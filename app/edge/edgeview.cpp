// Hosts Microsoft Edge WebView2 as a child of the app's window. One process per payee.
// Commands arrive on stdin, events leave on stdout, one per line, fields separated by tabs.
// WebView2 keeps its own default identity; this file never sets a user agent.
#include <windows.h>
#include <wincrypt.h>
#include <string>
#include <vector>
#include <functional>
#include <thread>
#include <map>
#include <algorithm>
#include "sdk/WebView2.h"
#include "sdk/uuids.h"
using std::string; using std::wstring;

static string u8(LPCWSTR w) { if (!w) return ""; int n = WideCharToMultiByte(CP_UTF8, 0, w, -1, 0, 0, 0, 0); string s(n ? n - 1 : 0, 0); if (n > 1) WideCharToMultiByte(CP_UTF8, 0, w, -1, &s[0], n, 0, 0); return s; }
static wstring w16(const string& s) { int n = MultiByteToWideChar(CP_UTF8, 0, s.data(), (int)s.size(), 0, 0); wstring w(n, 0); if (n) MultiByteToWideChar(CP_UTF8, 0, s.data(), (int)s.size(), &w[0], n); return w; }
static void say(string s) { for (char& c : s) if (c == '\n' || c == '\r') c = ' '; s += '\n'; DWORD d; const char* p = s.data(); size_t left = s.size(); HANDLE h = GetStdHandle(STD_OUTPUT_HANDLE); while (left && WriteFile(h, p, (DWORD)std::min<size_t>(left, 65536), &d, 0) && d) { p += d; left -= d; } }
static string take(LPWSTR w) { string s = u8(w); if (w) CoTaskMemFree(w); return s; }

template <class I, class A, class B> struct On final : I {
  LONG refs = 0; std::function<void(A, B)> f;
  On(std::function<void(A, B)> f) : f(f) {}
  HRESULT STDMETHODCALLTYPE QueryInterface(REFIID r, void** o) override { if (!o) return E_POINTER; if (r == IID_IUnknown || r == __uuidof(I)) { *o = static_cast<I*>(this); AddRef(); return S_OK; } *o = 0; return E_NOINTERFACE; }
  ULONG STDMETHODCALLTYPE AddRef() override { return InterlockedIncrement(&refs); }
  ULONG STDMETHODCALLTYPE Release() override { LONG n = InterlockedDecrement(&refs); if (!n) delete this; return n; }
  HRESULT STDMETHODCALLTYPE Invoke(A a, B b) override { f(a, b); return S_OK; }
};

// A few newer interfaces, called by position (checked against Microsoft's published bindings).
static const GUID IID_View4 = {0x20d02d59, 0x6df2, 0x42dc, {0xbd, 0x06, 0xf9, 0x8a, 0x69, 0x4b, 0x13, 0x02}}, IID_Frame2 = {0x7a6a5834, 0xd185, 0x4dbf, {0xb6, 0x3f, 0x4a, 0x9b, 0xc4, 0x31, 0x07, 0xd4}}, IID_Settings4 = {0xcb56846c, 0x4168, 0x4d53, {0xb0, 0x4f, 0x03, 0xb6, 0xd6, 0x79, 0x6f, 0xf2}};
MIDL_INTERFACE("38059770-9baa-11eb-a8b3-0242ac130003") OnFrame : IUnknown { virtual HRESULT STDMETHODCALLTYPE Invoke(ICoreWebView2*, IUnknown*) = 0; };
MIDL_INTERFACE("59dd7b4c-9baa-11eb-a8b3-0242ac130003") OnGone : IUnknown { virtual HRESULT STDMETHODCALLTYPE Invoke(IUnknown*, IUnknown*) = 0; };
__CRT_UUID_DECL(OnFrame, 0x38059770, 0x9baa, 0x11eb, 0xa8, 0xb3, 0x02, 0x42, 0xac, 0x13, 0x00, 0x03)
__CRT_UUID_DECL(OnGone, 0x59dd7b4c, 0x9baa, 0x11eb, 0xa8, 0xb3, 0x02, 0x42, 0xac, 0x13, 0x00, 0x03)
template <class... T> static HRESULT slot(IUnknown* o, int n, T... a) { typedef HRESULT(STDMETHODCALLTYPE * F)(IUnknown*, T...); return reinterpret_cast<F>((*reinterpret_cast<void***>(o))[n])(o, a...); }

struct Page { HWND w = 0; ICoreWebView2Controller* ctl = 0; ICoreWebView2* view = 0; std::vector<IUnknown*> frames; bool popup = false; };
static HWND parent, wnd; static ICoreWebView2Environment* envr; static Page first; static std::vector<Page*> popups; static ICoreWebView2Controller*& ctl = first.ctl; static ICoreWebView2*& view = first.view;
static RECT box = {0, 0, 0, 0}; static bool shown = false, quitting = false; static string pending;
static std::map<string, int> waiting;

static bool okUrl(const string& u) { return !u.rfind("https://", 0) || !u.rfind("blob:https://", 0) || u == "about:blank"; }
static void layout() {
  int w = box.right - box.left, h = box.bottom - box.top; bool on = shown && w > 0 && h > 0;
  SetWindowPos(wnd, HWND_TOP, box.left, box.top, w, h, SWP_NOACTIVATE | (on ? SWP_SHOWWINDOW : SWP_HIDEWINDOW));
  if (ctl) { RECT r = {0, 0, w, h}; ctl->put_Bounds(r); ctl->put_IsVisible(on); }
}
static void hist() { BOOL b = 0, f = 0; view->get_CanGoBack(&b); view->get_CanGoForward(&f); say(string("hist\t") + (b ? "1" : "0") + "\t" + (f ? "1" : "0")); }
typedef On<ICoreWebView2ExecuteScriptCompletedHandler, HRESULT, LPCWSTR> OnScript;
static void finished(const string& id) { auto i = waiting.find(id); if (i != waiting.end() && --i->second <= 0) { waiting.erase(i); say("end\t" + id); } }
static OnScript* reply(string id) { return new OnScript([id](HRESULT hr, LPCWSTR r) { if (SUCCEEDED(hr) && r) say("part\t" + id + "\t" + u8(r)); finished(id); }); }
static void exec(const string& id, const wstring& js) { // every page, popup and embedded frame
  if (!view) { say("end\t" + id); return; }
  std::vector<std::pair<ICoreWebView2*, std::vector<IUnknown*>>> all; for (Page* p : popups) if (p->view) all.push_back({p->view, p->frames}); all.push_back({view, first.frames});
  int n = 0; for (auto& a : all) n += 1 + (int)a.second.size(); waiting[id] = n;
  auto run = [&](std::function<HRESULT(OnScript*)> go) { OnScript* h = reply(id); h->AddRef(); HRESULT hr = go(h); h->Release(); if (FAILED(hr)) finished(id); };
  for (auto& a : all) { run([&](OnScript* h) { return a.first->ExecuteScript(js.c_str(), h); }); for (IUnknown* f : a.second) run([&](OnScript* h) { return slot<LPCWSTR, IUnknown*>(f, 19, js.c_str(), h); }); }
}
static string host(const string& u) { size_t a = u.find("://"); if (a == string::npos) return ""; a += 3; return u.substr(a, u.find_first_of("/?#", a) - a); }
static void openPopup(ICoreWebView2NewWindowRequestedEventArgs* a);
static void attach(Page* p, ICoreWebView2Controller* c) {
  ICoreWebView2* view = 0; p->ctl = c; c->AddRef(); c->get_CoreWebView2(&view); p->view = view; EventRegistrationToken t;
  ICoreWebView2Settings* s = 0; view->get_Settings(&s);
  if (s) { s->put_AreDevToolsEnabled(FALSE); s->put_AreHostObjectsAllowed(FALSE); s->put_IsWebMessageEnabled(FALSE);
    IUnknown* s4 = 0; if (SUCCEEDED(s->QueryInterface(IID_Settings4, (void**)&s4)) && s4) { slot<BOOL>(s4, 26, FALSE); slot<BOOL>(s4, 28, FALSE); s4->Release(); } s->Release(); }
  view->add_NavigationStarting(new On<ICoreWebView2NavigationStartingEventHandler, ICoreWebView2*, ICoreWebView2NavigationStartingEventArgs*>([p, view](ICoreWebView2*, ICoreWebView2NavigationStartingEventArgs* a) {
    LPWSTR w = 0; a->get_Uri(&w); string u = take(w);
    if (!okUrl(u)) { a->put_Cancel(TRUE); if (!u.rfind("http://", 0)) view->Navigate(w16("https://" + u.substr(7)).c_str()); else say("blocked\tOpened a \"" + u.substr(0, std::min<size_t>(u.find(':'), 20)) + "\" link"); return; }
    if (!p->popup) say("start"); }), &t);
  view->add_SourceChanged(new On<ICoreWebView2SourceChangedEventHandler, ICoreWebView2*, ICoreWebView2SourceChangedEventArgs*>([p, view](ICoreWebView2*, ICoreWebView2SourceChangedEventArgs* a) { BOOL n = 0; a->get_IsNewDocument(&n); LPWSTR w = 0; view->get_Source(&w); if (p->popup) { string u = take(w); if (!u.rfind("blob:", 0)) u = u.substr(5); SetWindowTextW(p->w, w16(host(u)).c_str()); return; } say("nav\t" + take(w) + "\t" + (n ? "1" : "0")); }), &t);
  view->add_HistoryChanged(new On<ICoreWebView2HistoryChangedEventHandler, ICoreWebView2*, IUnknown*>([p](ICoreWebView2*, IUnknown*) { if (!p->popup) hist(); }), &t);
  view->add_NavigationCompleted(new On<ICoreWebView2NavigationCompletedEventHandler, ICoreWebView2*, ICoreWebView2NavigationCompletedEventArgs*>([p, view](ICoreWebView2*, ICoreWebView2NavigationCompletedEventArgs* a) { BOOL ok = 0; a->get_IsSuccess(&ok); COREWEBVIEW2_WEB_ERROR_STATUS e = COREWEBVIEW2_WEB_ERROR_STATUS_UNKNOWN; a->get_WebErrorStatus(&e);
    // Edge would offer "continue anyway" here. This is where passwords and cards go, so there's no such choice.
    if (!ok && e >= COREWEBVIEW2_WEB_ERROR_STATUS_CERTIFICATE_COMMON_NAME_IS_INCORRECT && e <= COREWEBVIEW2_WEB_ERROR_STATUS_CERTIFICATE_IS_INVALID) { LPWSTR w = 0; view->get_Source(&w); say("unsafe\t" + host(take(w))); view->Navigate(L"about:blank"); }
    if (p->popup) { say("look"); return; } say(string("done\t") + (ok ? "1" : "0") + "\t" + std::to_string((int)e)); }), &t);
  view->add_NewWindowRequested(new On<ICoreWebView2NewWindowRequestedEventHandler, ICoreWebView2*, ICoreWebView2NewWindowRequestedEventArgs*>([view](ICoreWebView2*, ICoreWebView2NewWindowRequestedEventArgs* a) {
    LPWSTR w = 0; a->get_Uri(&w); string u = take(w); if (u.empty() || okUrl(u)) { openPopup(a); return; }
    a->put_Handled(TRUE); if (!u.rfind("http://", 0)) view->Navigate(w16("https://" + u.substr(7)).c_str()); else say("blocked\tRefused a \"" + u.substr(0, std::min<size_t>(u.find(':'), 20)) + "\" popup"); }), &t);
  view->add_PermissionRequested(new On<ICoreWebView2PermissionRequestedEventHandler, ICoreWebView2*, ICoreWebView2PermissionRequestedEventArgs*>([](ICoreWebView2*, ICoreWebView2PermissionRequestedEventArgs* a) { COREWEBVIEW2_PERMISSION_KIND k; a->get_PermissionKind(&k); a->put_State(COREWEBVIEW2_PERMISSION_STATE_DENY); say("blocked\tAsked for permission " + std::to_string((int)k)); }), &t);
  view->add_ProcessFailed(new On<ICoreWebView2ProcessFailedEventHandler, ICoreWebView2*, ICoreWebView2ProcessFailedEventArgs*>([p](ICoreWebView2*, ICoreWebView2ProcessFailedEventArgs* a) { if (p->popup) return; COREWEBVIEW2_PROCESS_FAILED_KIND k; a->get_ProcessFailedKind(&k); if ((int)k <= 1) say("error\tThe page crashed"); }), &t);
  IUnknown* v4 = 0;
  if (SUCCEEDED(view->QueryInterface(IID_View4, (void**)&v4)) && v4) {
    slot<IUnknown*, EventRegistrationToken*>(v4, 73, new On<OnFrame, ICoreWebView2*, IUnknown*>([p](ICoreWebView2*, IUnknown* a) {
      IUnknown *f = 0, *f2 = 0; if (FAILED(slot<IUnknown**>(a, 3, &f)) || !f) return; f->QueryInterface(IID_Frame2, (void**)&f2); f->Release(); if (!f2) return;
      p->frames.push_back(f2); EventRegistrationToken t;
      slot<IUnknown*, EventRegistrationToken*>(f2, 8, new On<OnGone, IUnknown*, IUnknown*>([p, f2](IUnknown*, IUnknown*) { auto i = std::find(p->frames.begin(), p->frames.end(), f2); if (i != p->frames.end()) { p->frames.erase(i); f2->Release(); } }), &t); }), &t);
    v4->Release();
  }
  if (p->popup) view->add_WindowCloseRequested(new On<ICoreWebView2WindowCloseRequestedEventHandler, ICoreWebView2*, IUnknown*>([p](ICoreWebView2*, IUnknown*) { PostMessageW(p->w, WM_CLOSE, 0, 0); }), &t);
}
static void start(ICoreWebView2Controller* c) { first.w = wnd; attach(&first, c); layout(); say("ready"); if (!pending.empty()) view->Navigate(w16(pending).c_str()); }
static void openPopup(ICoreWebView2NewWindowRequestedEventArgs* a) {
  ICoreWebView2Deferral* d = 0; a->GetDeferral(&d); a->AddRef(); a->put_Handled(TRUE);
  RECT r; GetWindowRect(parent, &r); Page* p = new Page; p->popup = true;
  p->w = CreateWindowExW(0, L"BillDeskPopup", L"Opening", WS_OVERLAPPEDWINDOW, r.left + 80, r.top + 60, std::max(700L, (r.right - r.left) * 3 / 4), std::max(520L, (r.bottom - r.top) * 4 / 5), parent, 0, GetModuleHandleW(0), 0);
  SetWindowLongPtrW(p->w, GWLP_USERDATA, (LONG_PTR)p); ShowWindow(p->w, SW_SHOWNORMAL); popups.push_back(p); say("popup\t" + std::to_string(popups.size()));
  auto done = [a, d] { if (d) { d->Complete(); d->Release(); } a->Release(); };
  HRESULT hr = envr->CreateCoreWebView2Controller(p->w, new On<ICoreWebView2CreateCoreWebView2ControllerCompletedHandler, HRESULT, ICoreWebView2Controller*>([p, a, done](HRESULT hr, ICoreWebView2Controller* c) {
    bool alive = std::find(popups.begin(), popups.end(), p) != popups.end();
    if (FAILED(hr) || !c || !alive || quitting) { if (c) c->Close(); done(); return; }
    attach(p, c); RECT b; GetClientRect(p->w, &b); c->put_Bounds(b); c->put_IsVisible(TRUE); a->put_NewWindow(p->view); done(); c->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC); }));
  if (FAILED(hr)) { done(); PostMessageW(p->w, WM_CLOSE, 0, 0); }
}
static LRESULT CALLBACK popProc(HWND h, UINT m, WPARAM w, LPARAM l) {
  Page* p = (Page*)GetWindowLongPtrW(h, GWLP_USERDATA);
  if (p && m == WM_SIZE && p->ctl) { RECT b; GetClientRect(h, &b); p->ctl->put_Bounds(b); return 0; }
  if (p && m == WM_MOVE && p->ctl) p->ctl->NotifyParentWindowPositionChanged();
  if (p && m == WM_SETFOCUS && p->ctl) { p->ctl->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC); return 0; }
  if (p && m == WM_DESTROY) { SetWindowLongPtrW(h, GWLP_USERDATA, 0); auto i = std::find(popups.begin(), popups.end(), p); if (i != popups.end()) popups.erase(i); if (p->ctl) p->ctl->Close(); p->ctl = 0; p->view = 0; if (!quitting) say("popup\t" + std::to_string(popups.size())); return 0; } // the small Page record is kept on purpose: late events may still name it
  return DefWindowProcW(h, m, w, l);
}
static void quit() { if (quitting) return; quitting = true; for (Page* p : std::vector<Page*>(popups)) DestroyWindow(p->w); if (ctl) ctl->Close(); DestroyWindow(wnd); }
static void command(const string& line) {
  std::vector<string> a; size_t p = 0, q; while ((q = line.find('\t', p)) != string::npos) { a.push_back(line.substr(p, q - p)); p = q + 1; } a.push_back(line.substr(p));
  const string& c = a[0];
  if (c == "bounds" && a.size() > 5) { int x = atoi(a[1].c_str()), y = atoi(a[2].c_str()); box = {x, y, x + atoi(a[3].c_str()), y + atoi(a[4].c_str())}; shown = a[5] == "1"; layout(); }
  else if (c == "moved") { if (ctl) ctl->NotifyParentWindowPositionChanged(); }
  else if (c == "open" && a.size() > 1 && okUrl(a[1])) { if (view) view->Navigate(w16(a[1]).c_str()); else pending = a[1]; }
  else if (c == "exec" && a.size() > 2) { DWORD n = 0; CryptStringToBinaryA(a[2].c_str(), 0, CRYPT_STRING_BASE64, 0, &n, 0, 0); string b(n, 0); CryptStringToBinaryA(a[2].c_str(), 0, CRYPT_STRING_BASE64, (BYTE*)&b[0], &n, 0, 0); b.resize(n); exec(a[1], w16(b)); }
  else if (c == "back" && view) view->GoBack(); else if (c == "forward" && view) view->GoForward(); else if (c == "reload" && view) view->Reload();
  else if (c == "blur") { // the page is a separate process, so Windows leaves the keyboard with it until told otherwise
    // a child window already shares the app's input queue; joining is only a fallback, and is never undone because that drops the keyboard focus
    SetFocus(parent); if (GetFocus() != parent) { AttachThreadInput(GetCurrentThreadId(), GetWindowThreadProcessId(parent, 0), TRUE); SetFocus(parent); }
    say("blurred"); }
  else if (c == "quit") quit();
}
static LRESULT CALLBACK proc(HWND h, UINT m, WPARAM w, LPARAM l) {
  if (m == WM_APP) { string* s = (string*)l; command(*s); delete s; return 0; }
  if (m == WM_APP + 1) { quit(); return 0; }
  if (m == WM_SETFOCUS && ctl) { ctl->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC); return 0; }
  if (m == WM_DESTROY) { PostQuitMessage(0); return 0; }
  return DefWindowProcW(h, m, w, l);
}
int WINAPI wWinMain(HINSTANCE inst, HINSTANCE, LPWSTR, int) {
  int n; LPWSTR* a = CommandLineToArgvW(GetCommandLineW(), &n); if (n < 3) return 2;
  parent = (HWND)(UINT_PTR)_wcstoui64(a[1], 0, 10); wstring data = a[2];
  typedef BOOL(WINAPI * Dpi)(HANDLE); Dpi dpi = (Dpi)(void*)GetProcAddress(GetModuleHandleW(L"user32"), "SetProcessDpiAwarenessContext"); if (dpi) dpi((HANDLE)-4); // same scaling as the app
  CoInitializeEx(0, COINIT_APARTMENTTHREADED);
  if (!IsWindow(parent)) { say("error\tThe app window was not found"); return 3; }
  WNDCLASSW c = {}; c.lpfnWndProc = proc; c.hInstance = inst; c.lpszClassName = L"BillDeskEdge"; c.hbrBackground = (HBRUSH)GetStockObject(WHITE_BRUSH); c.hCursor = LoadCursorW(0, (LPCWSTR)IDC_ARROW); RegisterClassW(&c);
  c.lpfnWndProc = popProc; c.hIcon = LoadIconW(inst, MAKEINTRESOURCEW(1)); c.lpszClassName = L"BillDeskPopup"; RegisterClassW(&c); c.lpszClassName = L"BillDeskEdge";
  SetWindowLongPtrW(parent, GWL_STYLE, GetWindowLongPtrW(parent, GWL_STYLE) | WS_CLIPCHILDREN);
  wnd = CreateWindowExW(0, c.lpszClassName, L"", WS_CHILD | WS_CLIPCHILDREN | WS_CLIPSIBLINGS, 0, 0, 10, 10, parent, 0, inst, 0);
  if (!wnd) { say("error\tThe page window could not be created (" + std::to_string(GetLastError()) + ")"); return 4; }
  std::thread([] { HANDLE in = GetStdHandle(STD_INPUT_HANDLE); string b; char k[4096]; DWORD d; while (ReadFile(in, k, sizeof k, &d, 0) && d) { b.append(k, d); size_t e; while ((e = b.find('\n')) != string::npos) { PostMessageW(wnd, WM_APP, 0, (LPARAM) new string(b.substr(0, e))); b.erase(0, e + 1); } } PostMessageW(wnd, WM_APP + 1, 0, 0); }).detach();
  wchar_t self[MAX_PATH * 2]; GetModuleFileNameW(0, self, MAX_PATH * 2); wstring dll = self; dll = dll.substr(0, dll.find_last_of(L'\\') + 1) + L"WebView2Loader.dll";
  HMODULE lib = LoadLibraryW(dll.c_str());
  typedef HRESULT(STDAPICALLTYPE * Make)(PCWSTR, PCWSTR, ICoreWebView2EnvironmentOptions*, ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler*); typedef HRESULT(STDAPICALLTYPE * Ver)(PCWSTR, LPWSTR*);
  Make make = lib ? (Make)(void*)GetProcAddress(lib, "CreateCoreWebView2EnvironmentWithOptions") : 0; Ver ver = lib ? (Ver)(void*)GetProcAddress(lib, "GetAvailableCoreWebView2BrowserVersionString") : 0;
  if (!make || !ver) { say("error\tA file this app needs is missing (WebView2Loader.dll)"); return 5; }
  LPWSTR v = 0; if (FAILED(ver(0, &v)) || !v) { say("missing"); return 6; } say("version\t" + take(v));
  HRESULT hr = make(0, data.c_str(), 0, new On<ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler, HRESULT, ICoreWebView2Environment*>([](HRESULT hr, ICoreWebView2Environment* e) {
    if (FAILED(hr) || !e) { say("error\tEdge could not start (" + std::to_string(hr) + ")"); quit(); return; }
    envr = e; e->AddRef(); HRESULT h2 = e->CreateCoreWebView2Controller(wnd, new On<ICoreWebView2CreateCoreWebView2ControllerCompletedHandler, HRESULT, ICoreWebView2Controller*>([](HRESULT hr, ICoreWebView2Controller* c) { if (quitting) { if (c) c->Close(); return; } if (FAILED(hr) || !c) { say("error\tEdge could not open a page (" + std::to_string(hr) + ")"); quit(); return; } start(c); }));
    if (FAILED(h2)) { say("error\tEdge could not open a page (" + std::to_string(h2) + ")"); quit(); } }));
  if (FAILED(hr)) { say("error\tEdge could not start (" + std::to_string(hr) + ")"); return 7; }
  MSG m; while (GetMessageW(&m, 0, 0, 0) > 0) { TranslateMessage(&m); DispatchMessageW(&m); }
  return 0;
}
