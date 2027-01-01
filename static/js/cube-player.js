// "3D로 보기"를 누를 때만 cubing.js를 불러와 대화 상자에 재생기를 띄운다.
(() => {
  // scripts/cube/build-player.sh로 묶어 둔 cubing.js. 상대 경로는 이 스크립트 위치 기준이다.
  const CUBING = './vendor/cubing/twisty.js';
  let dialog;

  function ensureDialog() {
    if (dialog) return dialog;
    dialog = document.createElement('dialog');
    dialog.className = 'cube-dialog';
    dialog.innerHTML = '<p class="cube-title"></p><div class="cube-stage"></div><dl class="cube-steps"><dt>Moves</dt><dd class="cube-alg"></dd><dt>Setup</dt><dd class="cube-setup"></dd></dl><button type="button">닫기</button>';
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
    // close 이벤트는 비동기라, 그 사이에 다시 열렸으면 새 재생기를 지우지 않는다.
    dialog.addEventListener('close', () => {
      if (!dialog.open) dialog.querySelector('.cube-stage').replaceChildren();
    });
    document.body.appendChild(dialog);
    return dialog;
  }

  // 돌기 시작한 수를 강조하고, 다 돈 뒤에도 다음 수가 시작할 때까지 그대로 둔다.
  // cubing.js의 TwistyAlgViewer는 멈춰 있을 때 다음 수를 미리 칠해서 쓰지 않는다.
  function showMoves(container, player, alg) {
    const items = alg.replace(/[()]/g, '').trim().split(/\s+/).map((move, index) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'cube-move';
      item.textContent = move;
      item.addEventListener('click', async () => {
        const indexer = await player.experimentalModel.indexer.get();
        player.pause();
        player.timestamp = indexer.indexToMoveStartTimestamp(index) + indexer.moveDuration(index);
        mark(index);
      });
      return item;
    });
    const mark = (index) => items.forEach((item, i) => item.classList.toggle('current', i === index));
    container.replaceChildren(...items);
    player.experimentalModel.currentMoveInfo.addFreshListener((info) => {
      if (info.currentMoves.length) mark(info.patternIndex); // 지금 돌고 있는 수
    });
    player.experimentalModel.detailedTimelineInfo.addFreshListener((timeline) => {
      if (timeline.atStart) mark(-1);
      else if (timeline.atEnd) mark(items.length - 1);
    });
  }

  document.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-cube-alg]');
    if (!button) return;
    const box = ensureDialog();
    const stage = box.querySelector('.cube-stage');
    box.querySelector('.cube-title').textContent = button.dataset.cubeName;
    const moves = box.querySelector('.cube-alg');
    moves.textContent = button.dataset.cubeAlg; // 재생기를 불러오기 전이나 실패했을 때 보이는 글자
    box.querySelector('.cube-setup').textContent = button.dataset.cubeSetup;
    stage.textContent = '불러오는 중…';
    box.showModal();
    try {
      const { TwistyPlayer } = await import(CUBING);
      if (!box.open) return;
      const mask = button.dataset.cubeMask;
      const player = new TwistyPlayer({
        ...(mask && { experimentalStickeringMaskOrbits: mask }),
        puzzle: '3x3x3',
        alg: button.dataset.cubeAlg.replace(/[()]/g, ''),
        experimentalSetupAlg: button.dataset.cubeSetup,
        cameraLatitude: 28,
        cameraLongitude: 32,
        hintFacelets: 'none',
        background: 'none',
        viewerLink: 'none', // Twizzle로 나가는 Tw 버튼을 숨긴다
      });
      stage.replaceChildren(player);
      showMoves(moves, player, button.dataset.cubeAlg);
    } catch {
      stage.textContent = '3D 재생기를 불러오지 못했습니다. 네트워크를 확인해 주세요.';
    }
  });
})();
