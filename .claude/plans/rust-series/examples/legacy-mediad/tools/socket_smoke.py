"""소켓 모드 연기 시험(POSIX 전용). 데몬을 띄워 두 클라이언트로 명령을 보내고 응답 형식만 확인한다.

사용: python tools/socket_smoke.py <실행 파일>
"""
import os
import socket
import subprocess
import sys
import tempfile
import time


def ask(path, lines):
    with socket.socket(socket.AF_UNIX, socket.SOCK_STREAM) as s:
        s.connect(path)
        s.sendall(''.join(l + '\n' for l in lines).encode())
        data = b''
        while data.count(b'\n.\n') < len(lines):
            chunk = s.recv(4096)
            if not chunk:
                break
            data += chunk
        return data.decode()


def main():
    exe = sys.argv[1]
    with tempfile.TemporaryDirectory() as tmp:
        sock = os.path.join(tmp, 'mediad.sock')
        p = subprocess.Popen([exe, '--socket', sock, '--state', os.path.join(tmp, 'state.bin')])
        try:
            for _ in range(50):
                if os.path.exists(sock):
                    break
                time.sleep(0.1)
            a = ask(sock, ['set 40', 'status'])
            b = ask(sock, ['night on', 'status'])
        finally:
            p.terminate()
            p.wait(timeout=10)
    print(a + b, end='')
    ok = 'status 40 0 0 0' in a and 'status 30 0 1 0' in b
    print('socket smoke:', 'ok' if ok else 'FAIL')
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
