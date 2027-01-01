@echo off
rem usage: cpp.cmd <vs-path> <name> <out-dir>
call "%~1\VC\Auxiliary\Build\vcvars64.bat" >nul
cl /nologo /std:c++17 /EHsc /utf-8 /Fo"%~3\%~2.obj" /Fe"%~3\%~2-cpp.exe" "%~dp0%~2.cpp" >nul && "%~3\%~2-cpp.exe"
