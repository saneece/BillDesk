#!/bin/sh
cd "$(dirname "$0")" && mkdir -p build && x86_64-w64-mingw32-g++ -std=c++17 -O2 -s -Wall -Wno-unknown-pragmas -Isdk -DUNICODE -D_WIN32_WINNT=0x0A00 -municode -mwindows -static edgeview.cpp -o build/edgeview.exe -lole32 -lcrypt32 -lshell32 -luser32 -lgdi32 -luuid && cp sdk/WebView2Loader.dll build/ && ls -la build
