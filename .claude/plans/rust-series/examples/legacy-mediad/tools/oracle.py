"""legacy-mediad 오라클: 사례 파일을 실행해 골든 출력과 비교한다.

사용:
    python tools/oracle.py <실행 파일>            # 비교. 다르면 종료 코드 1
    python tools/oracle.py <실행 파일> --update   # 골든 다시 만들기(바뀐 내용은 diff로 검토한 뒤 커밋)

사례 파일(tests/cases/*.txt)은 명령 한 줄씩이며 "--- restart" 줄에서 프로세스를 다시 띄운다.
사례마다 빈 임시 디렉터리에 상태 파일을 두고, 재시작해도 같은 상태 파일을 쓴다.
"""
import difflib
import pathlib
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
CASES = ROOT / 'tests' / 'cases'
GOLDEN = ROOT / 'tests' / 'golden'


def run_case(exe, case):
    text = case.read_text(encoding='utf-8').replace('\r\n', '\n')
    runs = [r.strip('\n') + '\n' for r in text.split('--- restart\n')]
    out = []
    with tempfile.TemporaryDirectory() as tmp:
        state = str(pathlib.Path(tmp) / 'state.bin')
        for i, stdin in enumerate(runs, 1):
            p = subprocess.run([exe, '--state', state], input=stdin.encode('utf-8'), capture_output=True, timeout=30)
            out.append('=== run %d exit=%d\n' % (i, p.returncode))
            out.append(p.stdout.decode('utf-8').replace('\r\n', '\n'))
            if p.stderr:
                out.append('=== stderr\n' + p.stderr.decode('utf-8', 'replace').replace('\r\n', '\n'))
    return ''.join(out)


def main():
    exe, update = str(pathlib.Path(sys.argv[1]).resolve()), '--update' in sys.argv[2:]
    failed = 0
    for case in sorted(CASES.glob('*.txt')):
        got = run_case(exe, case)
        gold = GOLDEN / (case.stem + '.out')
        if update:
            GOLDEN.mkdir(exist_ok=True)
            gold.write_text(got, encoding='utf-8', newline='\n')
            print('updated', gold.name)
            continue
        want = gold.read_text(encoding='utf-8').replace('\r\n', '\n') if gold.exists() else ''
        if got == want:
            print('ok  ', case.name)
        else:
            failed += 1
            print('FAIL', case.name)
            sys.stdout.writelines(difflib.unified_diff(want.splitlines(True), got.splitlines(True), 'golden', 'actual'))
    print('cases=%d failed=%d' % (len(list(CASES.glob('*.txt'))), failed))
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
