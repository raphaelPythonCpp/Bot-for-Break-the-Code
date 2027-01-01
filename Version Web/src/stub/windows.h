// Remplace <windows.h> pour compiler le code du terminal vers le web : la page n'utilise pas la console.
#pragma once
typedef void* HANDLE;
typedef unsigned long DWORD;
typedef unsigned short WORD;
#define STD_INPUT_HANDLE ((DWORD)-10)
#define STD_OUTPUT_HANDLE ((DWORD)-11)
#define CP_UTF8 65001
#define KEY_EVENT 1
#define VK_RETURN 13
#define VK_SPACE 32
struct KEY_EVENT_RECORD{ int bKeyDown; WORD wVirtualKeyCode; };
struct INPUT_RECORD{ WORD EventType; struct { KEY_EVENT_RECORD KeyEvent; } Event; };
inline HANDLE GetStdHandle(DWORD){ return 0; }
inline int GetConsoleMode(HANDLE, DWORD*){ return 0; }
inline int SetConsoleMode(HANDLE, DWORD){ return 1; }
inline int SetConsoleOutputCP(int){ return 1; }
inline int FlushConsoleInputBuffer(HANDLE){ return 1; }
inline void Sleep(int){}
inline int ReadConsoleInput(HANDLE, INPUT_RECORD*, int, DWORD*){ return 0; }
