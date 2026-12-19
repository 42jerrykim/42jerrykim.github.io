@echo off
rem usage: cpp.cmd <vs-path> <source> <exe>
call "%~1\VC\Auxiliary\Build\vcvars64.bat" >nul 2>nul
cl /nologo /std:c++17 /EHsc /utf-8 /W4 /WX /Fo"%~3.obj" /Fe"%~3" "%~2"
