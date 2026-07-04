import { useEffect, useMemo, useRef } from 'react';

const WORLDS = {
  day: { width: 1000, height: 910 },
  night: { width: 1000, height: 640 }
};

const sprite = (name) => `/assets/sprites/${name}.png`;

const daySpotLayout = {
  practice: {
    x: 190,
    y: 398,
    width: 260,
    hit: [-145, -210, 290, 250],
    label: { x: 195, y: 126 },
    sign: ['练歌房', '歌力 +2']
  },
  seaside: {
    x: 490,
    y: 356,
    width: 220,
    hit: [-120, -178, 240, 215],
    label: { x: 520, y: 98 },
    sign: ['海边', '灵感 +2']
  },
  prop: {
    x: 795,
    y: 392,
    width: 248,
    hit: [-138, -215, 276, 250],
    label: { x: 805, y: 126 },
    sign: ['道具店', '舞台氛围 +2']
  },
  wall: {
    x: 182,
    y: 640,
    width: 260,
    hit: [-146, -164, 292, 190],
    label: { x: 178, y: 504 },
    sign: ['留言墙', '粉丝热度 +2']
  },
  record: {
    x: 720,
    y: 678,
    width: 280,
    hit: [-156, -198, 312, 225],
    label: { x: 752, y: 510 },
    sign: ['唱片小屋', '行动点恢复']
  }
};

const styleColors = {
  healing: [0.6, 0.94, 0.82, 1],
  burning: [1, 0.54, 0.66, 1],
  denpa: [1, 0.84, 0.42, 1],
  narrative: [0.61, 0.55, 1, 1],
  starsea: [0.41, 0.84, 1, 1]
};

const hex = (value, alpha = 1) => [
  ((value >> 16) & 255) / 255,
  ((value >> 8) & 255) / 255,
  (value & 255) / 255,
  alpha
];

export default function PixelWorld({ mode, game, spots = [], onPrepare }) {
  const canvasRef = useRef(null);
  const onPrepareRef = useRef(onPrepare);
  const world = WORLDS[mode] ?? WORLDS.day;

  useEffect(() => {
    onPrepareRef.current = onPrepare;
  }, [onPrepare]);

  const assetNames = useMemo(() => {
    if (mode === 'day') {
      return [
        'reference-day-scene',
        'bg-day-sea',
        'ray-idle',
        'item-star-light',
        'item-crystal-charm',
        ...spots.map((spot) => spot.asset)
      ];
    }

    return ['bg-night-stage', 'ray-singing'];
  }, [mode, spots]);

  const assetKey = assetNames.join('|');
  const streamStyles = game.currentStream?.styles?.join('|') ?? '';
  const streamSegment = game.currentStream?.segmentIndex ?? 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let alive = true;
    let frameId = 0;
    let renderer;

    async function mount() {
      renderer = new WebGlPixelRenderer(canvas, world);
      canvas.dataset.renderer = 'webgl';
      window.__RAYPET_PIXEL_RENDERER__ = {
        mode,
        type: 'webgl',
        name: 'webgl',
        width: world.width,
        height: world.height
      };

      const images = await loadImages(assetNames);

      if (!alive) {
        renderer.destroy();
        return;
      }

      const textures = createTextures(renderer, images);
      const text = createSceneText(renderer, { game, mode, spots });

      const render = () => {
        const time = 0;
        renderer.clear(hex(mode === 'day' ? 0x79dfff : 0x07112c));

        if (mode === 'day') {
          drawDayScene(renderer, textures, text, {
            game,
            spots,
            time
          });
        } else {
          drawNightScene(renderer, textures, text, {
            game,
            time
          });
        }
      };

      render();
    }

    const handlePointer = (event) => {
      if (mode !== 'day' || game.actionPoints <= 0) return;

      const rect = canvas.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * world.width;
      const y = ((event.clientY - rect.top) / rect.height) * world.height;

      const hitSpot = spots.find((spot) => {
        const layout = daySpotLayout[spot.id];
        if (!layout) return false;
        const [hitX, hitY, hitWidth, hitHeight] = layout.hit;
        return (
          x >= layout.x + hitX
          && x <= layout.x + hitX + hitWidth
          && y >= layout.y + hitY
          && y <= layout.y + hitY + hitHeight
        );
      });

      if (hitSpot) {
        onPrepareRef.current?.(hitSpot.id);
      }
    };

    canvas.addEventListener('pointerdown', handlePointer);
    mount().catch((error) => {
      console.error('Unable to mount WebGL pixel world', error);
    });

    return () => {
      alive = false;
      canvas.removeEventListener('pointerdown', handlePointer);
      window.cancelAnimationFrame(frameId);
      renderer?.destroy();
    };
  }, [
    assetKey,
    game.actionPoints,
    game.currentStream?.isMemorial,
    game.day,
    mode,
    spots,
    streamSegment,
    streamStyles,
    world.height,
    world.width
  ]);

  return (
    <canvas
      ref={canvasRef}
      className="pixel-world-canvas"
      width={world.width}
      height={world.height}
      role="img"
      aria-label={mode === 'day' ? '2.5D WebGL 像素渲染的光之海湾筹备场景' : '2.5D WebGL 像素渲染的星光歌回舞台'}
    />
  );
}

async function loadImages(assetNames) {
  const entries = await Promise.all(
    assetNames.map(async (name) => {
      const image = await loadImage(sprite(name));
      return [name, image];
    })
  );

  return Object.fromEntries(entries);
}

function createTextures(renderer, images) {
  return Object.fromEntries(
    Object.entries(images).map(([name, image]) => [name, renderer.createImageTexture(image)])
  );
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Unable to load ${url}`));
    image.src = url;
  });
}

function createSceneText(renderer, { game, mode, spots }) {
  if (mode === 'day') {
    const canAct = game.actionPoints > 0;
    return {
      speech: renderer.createSpeechTexture(
        canAct ? ['今天也要把歌', '回准备好。'] : ['白天筹备完成，', '去夜晚舞台吧。']
      ),
      labels: Object.fromEntries(spots.map((spot) => {
        const layout = daySpotLayout[spot.id];
        return [
          spot.id,
          renderer.createSignTexture(layout?.sign?.[0] ?? spot.label, layout?.sign?.[1] ?? spot.short)
        ];
      }))
    };
  }

  return {
    live: renderer.createTextTexture(game.currentStream?.isMemorial ? 'MEMORIAL' : 'LIVE', {
      width: 110,
      height: 24,
      fontSize: 15,
      color: '#fff4cf',
      weight: 900,
      align: 'left'
    })
  };
}

function drawDayScene(renderer, textures, text, { game, spots, time }) {
  if (textures['reference-day-scene']) {
    renderer.texture(textures['reference-day-scene'], renderer.width / 2, renderer.height / 2, renderer.width, renderer.height, {
      anchorX: 0.5,
      anchorY: 0.5
    });
    drawReferenceSceneGleam(renderer, time, game.actionPoints > 0);
    return;
  }

  drawDayBackdrop(renderer, textures['bg-day-sea'], time);
  drawHarborPlaza(renderer, time);
  drawHarborDetails(renderer, textures, time);

  const canAct = game.actionPoints > 0;
  const drawables = spots
    .map((spot) => ({ spot, layout: daySpotLayout[spot.id], texture: textures[spot.asset] }))
    .filter((item) => item.layout && item.texture)
    .sort((a, b) => a.layout.y - b.layout.y);

  drawables.forEach(({ layout, texture }) => {
    drawSpotAsset(renderer, texture, {
      layout,
      active: canAct,
      time
    });
  });

  drawDayForeground(renderer, time);

  drawables.forEach(({ spot, layout }) => {
    drawSign(renderer, text.labels[spot.id], {
      x: layout.label.x,
      y: layout.label.y,
      targetX: layout.x,
      targetY: layout.y - 70,
      active: canAct
    });
  });

  drawRay(renderer, textures['ray-idle'], text.speech, {
    x: 466,
    y: 725 + Math.sin(time * 2.1) * 4,
    width: 168
  });
}

function drawReferenceSceneGleam(renderer, time, active) {
  const alpha = active ? 0.36 : 0.18;
  for (let i = 0; i < 10; i += 1) {
    const x = 88 + ((i * 137 + Math.floor(time * 18)) % 820);
    const y = 58 + ((i * 53) % 210);
    const size = i % 3 === 0 ? 8 : 5;
    drawSpark(renderer, x, y, size, hex(0xffffff, alpha));
  }

  for (let i = 0; i < 9; i += 1) {
    const x = 28 + ((i * 121 + Math.floor(time * 24)) % 930);
    const y = 774 + ((i * 31) % 98);
    renderer.rect(x, y, 44, 3, hex(0xeaffff, 0.24 + alpha * 0.25));
  }
}

function drawDayBackdrop(renderer, seaTexture, time) {
  const { width, height } = renderer;

  for (let y = 0; y < 250; y += 10) {
    const t = y / 250;
    renderer.rect(0, y, width, 10, [
      0.28 + t * 0.08,
      0.73 + t * 0.1,
      1,
      1
    ]);
  }

  renderer.rect(0, 164, width, 92, hex(0xd9fbff, 0.16));
  renderer.rect(0, 254, width, height - 254, hex(0x1fa8cf));

  drawSoftCloud(renderer, 28, 34, 1.36);
  drawSoftCloud(renderer, 305, 46, 0.9);
  drawSoftCloud(renderer, 660, 40, 1.05);
  drawSoftCloud(renderer, 850, 74, 0.72);

  for (let i = 0; i < 22; i += 1) {
    const x = (i * 89 + Math.floor(time * 8)) % (width + 80) - 40;
    const y = 54 + ((i * 41) % 126);
    drawSpark(renderer, x, y, i % 4 === 0 ? 9 : 5, hex(0xf7fdff, 0.8));
  }

  if (seaTexture) {
    renderer.texture(seaTexture, width / 2, 228, width, 96, {
      anchorX: 0.5,
      anchorY: 0.5,
      alpha: 0.94
    });
    renderer.texture(seaTexture, width / 2, 850, width * 1.08, 104, {
      anchorX: 0.5,
      anchorY: 0.5,
      alpha: 0.92
    });
  }

  for (let y = 235; y < height; y += 22) {
    const offset = (y * 5 + Math.floor(time * 16)) % 70;
    for (let x = -50; x < width; x += 105) {
      const alpha = y > 690 ? 0.64 : 0.34;
      renderer.rect(x + offset, y, 40, 3, hex(0xe8fdff, alpha));
      renderer.rect(x + offset + 48, y + 8, 24, 2, hex(0xffffff, alpha * 0.72));
    }
  }
}

function drawHarborPlaza(renderer, time) {
  const deck = [50, 330, 430, 214, 970, 360, 982, 710, 610, 890, 68, 748];
  const lowerLeft = [50, 330, 68, 748, 610, 890, 610, 845, 90, 712, 80, 374];
  const lowerRight = [970, 360, 982, 710, 610, 890, 610, 845, 940, 680, 930, 392];

  renderer.polygon(lowerLeft, hex(0x897260));
  renderer.polygon(lowerRight, hex(0x68524b));
  renderer.polygon(deck, hex(0xd7b995));
  renderer.polyline([...deck, deck[0], deck[1]], hex(0x5d4b45, 0.78), 3);

  for (let x = -180; x <= 1120; x += 56) {
    renderer.line(x, 304, x + 760, 830, hex(0x947967, 0.34), 2);
    renderer.line(x + 23, 270, x + 780, 792, hex(0xf2d8b3, 0.16), 1);
  }

  for (let x = -20; x <= 1180; x += 64) {
    renderer.line(x, 812, x + 520, 236, hex(0x947967, 0.28), 2);
    renderer.line(x + 30, 836, x + 550, 260, hex(0xffeed4, 0.14), 1);
  }

  for (let i = 0; i < 68; i += 1) {
    const x = 80 + ((i * 127) % 840);
    const y = 342 + ((i * 59) % 458);
    const alpha = 0.08 + ((i % 5) * 0.018);
    renderer.rect(x, y, 10 + (i % 3) * 6, 2, hex(0x5f4c45, alpha));
  }

  renderer.polygon([345, 835, 430, 770, 548, 790, 470, 875], hex(0xf7dbb3, 0.82));
  renderer.polyline([345, 835, 430, 770, 548, 790, 470, 875, 345, 835], hex(0x72584d, 0.7), 2);
  for (let step = 0; step < 5; step += 1) {
    renderer.line(376 + step * 22, 826 - step * 12, 492 + step * 16, 846 - step * 8, hex(0x8a6d5b, 0.36), 2);
  }

  const shimmer = 0.22 + Math.sin(time * 2.4) * 0.06;
  renderer.polygon([384, 438, 468, 408, 560, 438, 470, 472], hex(0x61d7ff, shimmer));
}

function drawHarborDetails(renderer, textures, time) {
  drawRopes(renderer, [
    [82, 740],
    [145, 724],
    [230, 728],
    [338, 774],
    [610, 804],
    [850, 714],
    [940, 658]
  ]);

  drawRopes(renderer, [
    [450, 292],
    [520, 285],
    [606, 304]
  ]);

  drawPixelCrystal(renderer, 735, 792, 1.1, time);
  drawPixelCrystal(renderer, 920, 735, 0.9, time + 1);
  drawPixelCrystal(renderer, 334, 486, 0.72, time + 2);
  drawFlowerCluster(renderer, 318, 468);
  drawFlowerCluster(renderer, 840, 500);
  drawFlag(renderer, 552, 228, time);

  if (textures['item-star-light']) {
    renderer.texture(textures['item-star-light'], 438, 230, 84, 136, {
      anchorX: 0.5,
      anchorY: 1
    });
  }

  renderer.rect(482, 286, 18, 72, hex(0x6f5142));
  renderer.rect(477, 278, 28, 12, hex(0x5a4036));
  renderer.rect(138, 742, 24, 74, hex(0x674838));
  renderer.rect(127, 730, 45, 15, hex(0x4b352e));
  renderer.ellipse(150, 830, 54, 22, hex(0x123b63, 0.36));
}

function drawSpotAsset(renderer, texture, { layout, active, time }) {
  const lift = active ? Math.sin(time * 2.4 + layout.x * 0.02) * 2 : 0;
  const alpha = active ? 1 : 0.56;
  const scale = layout.width / texture.width;
  const width = texture.width * scale;
  const height = texture.height * scale;

  renderer.ellipse(layout.x + 8, layout.y + 10, width * 0.34, 22, hex(0x172339, 0.24));
  renderer.texture(texture, layout.x, layout.y + lift, width, height, {
    anchorX: 0.5,
    anchorY: 1,
    alpha
  });
}

function drawDayForeground(renderer, time) {
  const foam = 0.58 + Math.sin(time * 2) * 0.08;
  renderer.polygon([0, 782, 115, 760, 190, 792, 134, 846, 0, 872], hex(0x39c5df, 0.7));
  renderer.polygon([342, 838, 424, 802, 548, 833, 470, 894, 320, 888], hex(0xf5d8a7, 0.82));
  renderer.polyline([0, 782, 115, 760, 190, 792, 134, 846], hex(0xeaffff, foam), 4);
  renderer.polyline([342, 838, 424, 802, 548, 833, 470, 894], hex(0xeaffff, foam), 4);
  for (let index = 0; index < 6; index += 1) {
    renderer.line(364 + index * 24, 836 - index * 6, 486 + index * 10, 860 - index * 3, hex(0x8c705e, 0.36), 2);
  }

  for (const [x, y] of [
    [102, 858],
    [178, 830],
    [812, 818],
    [905, 802],
    [948, 770]
  ]) {
    renderer.ellipse(x, y, 10, 5, hex(0xd0b18a));
    renderer.rect(x - 5, y - 24, 10, 25, hex(0x775139));
    renderer.rect(x - 8, y - 29, 16, 8, hex(0x4c342d));
  }
}

function drawSign(renderer, label, { x, y, active }) {
  const alpha = active ? 0.95 : 0.66;
  renderer.rect(x - 59, y - 37, 118, 72, hex(0x4b392f, alpha));
  renderer.rect(x - 56, y - 34, 112, 66, hex(0xffd16f, alpha));
  renderer.rect(x - 52, y - 30, 104, 58, hex(0x17375d, alpha));
  renderer.rect(x - 48, y - 26, 96, 50, hex(0x1f4872, alpha));
  renderer.polygon([x - 15, y + 34, x + 15, y + 34, x, y + 58], hex(0x17375d, alpha));
  renderer.texture(label, x, y - 1, label.width, label.height, {
    anchorX: 0.5,
    anchorY: 0.5,
    alpha
  });
}

function drawRay(renderer, texture, speech, { x, y, width }) {
  const scale = width / texture.width;
  renderer.ellipse(x, y + 8, 62, 19, hex(0x15233a, 0.28));
  renderer.texture(texture, x, y, texture.width * scale, texture.height * scale, {
    anchorX: 0.5,
    anchorY: 1
  });

  const bubbleX = x + 18;
  const bubbleY = y - 220;
  renderer.rect(bubbleX - 78, bubbleY - 46, 156, 84, hex(0x6a5649, 0.62));
  renderer.rect(bubbleX - 74, bubbleY - 42, 148, 76, hex(0xfff5dd, 0.96));
  renderer.polygon([bubbleX - 13, bubbleY + 34, bubbleX + 12, bubbleY + 34, x + 7, y - 160], hex(0xfff5dd, 0.96));
  renderer.texture(speech, bubbleX, bubbleY - 2, speech.width, speech.height, {
    anchorX: 0.5,
    anchorY: 0.5
  });
}

function drawNightScene(renderer, textures, text, { game, time }) {
  const stream = game.currentStream ?? {};
  const selectedStyles = stream.styles ?? [];
  const segmentIndex = stream.segmentIndex ?? 0;

  drawNightBackdrop(renderer, time);
  drawNightStage(renderer, textures['bg-night-stage'], selectedStyles, segmentIndex, time);
  drawStageRay(renderer, textures['ray-singing'], time);
  drawLiveBadge(renderer, text.live, stream.isMemorial);
}

function drawNightBackdrop(renderer, time) {
  const { width, height } = renderer;
  renderer.rect(0, 0, width, height, hex(0x07112c));
  renderer.rect(0, 334, width, height - 334, hex(0x081b3d));

  for (let i = 0; i < 110; i += 1) {
    const x = (i * 83) % width;
    const y = 18 + ((i * 47) % 250);
    const size = i % 7 === 0 ? 3 : 2;
    const alpha = 0.54 + Math.sin(time * 1.4 + i) * 0.24;
    renderer.rect(x, y, size, size, hex(i % 5 === 0 ? 0xffe59a : 0xc5f5ff, alpha));
  }
}

function drawNightStage(renderer, texture, selectedStyles, segmentIndex, time) {
  const { width, height } = renderer;
  renderer.polygon([260, 0, 360, 0, 552, 450, 180, 450], hex(0x6fe7ff, 0.14));
  renderer.polygon([628, 0, 730, 0, 820, 452, 432, 452], hex(0xffe994, 0.11));
  renderer.ellipse(500, 410, 205, 92, hex(0x64dfff, 0.16));

  if (texture) {
    renderer.texture(texture, width / 2, height, width, 128, {
      anchorX: 0.5,
      anchorY: 1
    });
  }

  renderer.polygon([128, 432, 500, 324, 872, 432, 500, 550], hex(0x243d67));
  renderer.polygon([128, 432, 500, 550, 500, 604, 92, 494], hex(0x142544));
  renderer.polygon([872, 432, 500, 550, 500, 604, 908, 494], hex(0x0d1c38));
  renderer.polyline([128, 432, 500, 324, 872, 432, 500, 550, 128, 432], hex(0x8ee8ff, 0.48), 2);

  selectedStyles.forEach((styleId, index) => {
    const color = styleColors[styleId] ?? styleColors.starsea;
    renderer.ellipse(470 + index * 60, 395 - index * 16, 90 + index * 20, 48 + index * 12, [
      color[0],
      color[1],
      color[2],
      0.14
    ]);
  });

  for (let x = 158; x <= 842; x += 52) {
    const lit = (x / 52 + segmentIndex) % 3 !== 0;
    const alpha = lit ? 0.78 + Math.sin(time * 4 + x * 0.2) * 0.12 : 0.44;
    renderer.rect(x, 440, 18, 7, hex(lit ? 0xffe58f : 0x4a6d91, alpha));
  }
  for (let i = 0; i < 3; i += 1) {
    renderer.rect(828 + i * 28, 70, 18, 18, hex(i <= segmentIndex ? 0xffd66b : 0x26415f));
  }
}

function drawStageRay(renderer, texture, time) {
  const x = 500;
  const y = 510 + Math.sin(time * 2.8) * 2;
  renderer.ellipse(x, y - 112, 112, 112, hex(0x70e7ff, 0.15));
  renderer.ellipse(x, y + 6, 76, 23, hex(0x000000, 0.3));

  renderer.rect(x + 52, y - 172, 5, 164, hex(0xb6e9ff));
  renderer.rect(x + 40, y - 180, 35, 10, hex(0xfff0b8));
  renderer.rect(x + 32, y - 10, 50, 6, hex(0x7ea9c9));
  renderer.texture(texture, x, y, texture.width * 0.78, texture.height * 0.78, {
    anchorX: 0.5,
    anchorY: 1
  });
}

function drawLiveBadge(renderer, liveText, isMemorial) {
  renderer.rect(32, renderer.height - 64, 132, 34, hex(0x07112c, 0.78));
  renderer.rect(46, renderer.height - 52, 12, 12, hex(isMemorial ? 0xffd66b : 0xff6587));
  renderer.texture(liveText, 70, renderer.height - 46, liveText.width, liveText.height, {
    anchorX: 0,
    anchorY: 0.5
  });
}

function drawSoftCloud(renderer, x, y, scale) {
  const s = 10 * scale;
  const blocks = [
    [0, 3, 9, 3],
    [2, 1, 5, 2],
    [6, 0, 6, 3],
    [11, 2, 5, 3],
    [4, 5, 12, 2],
    [1, 6, 6, 1]
  ];

  blocks.forEach(([bx, by, bw, bh], index) => {
    const color = index % 2 ? 0xe5f7ff : 0xffffff;
    renderer.rect(x + bx * s, y + by * s, bw * s, bh * s, hex(color, 0.82));
  });
  renderer.rect(x + 6 * s, y + 7 * s, 12 * s, 1.5 * s, hex(0x78b5df, 0.28));
}

function drawSpark(renderer, x, y, size, color) {
  renderer.rect(x - size, y, size * 2 + 1, 2, color);
  renderer.rect(x, y - size, 2, size * 2 + 1, color);
}

function drawRopes(renderer, points) {
  points.forEach(([x, y], index) => {
    renderer.ellipse(x, y + 15, 11, 5, hex(0x18243a, 0.2));
    renderer.rect(x - 5, y - 24, 10, 43, hex(0x7a573f));
    renderer.rect(x - 8, y - 29, 16, 9, hex(0x4e362e));
    renderer.rect(x + 2, y - 21, 3, 34, hex(0xd0a574, 0.22));

    const next = points[index + 1];
    if (next) {
      renderer.line(x + 5, y - 8, next[0] - 5, next[1] - 8, hex(0xffe4a8, 0.56), 3);
      renderer.line(x + 5, y - 2, next[0] - 5, next[1] - 2, hex(0x6a4736, 0.46), 2);
    }
  });
}

function drawFlag(renderer, x, y, time) {
  renderer.rect(x - 4, y, 8, 146, hex(0x5f4a3c));
  renderer.rect(x - 9, y - 7, 18, 12, hex(0xe2c783));
  renderer.polygon([
    x + 4,
    y + 22,
    x + 110,
    y + 36 + Math.sin(time * 2) * 4,
    x + 100,
    y + 82,
    x + 4,
    y + 66
  ], hex(0xdaf5ff, 0.88));
  renderer.polyline([x + 14, y + 44, x + 50, y + 58, x + 82, y + 50], hex(0x5c9ad0, 0.62), 3);
}

function drawFlowerCluster(renderer, x, y) {
  const colors = [0xf8f3cf, 0x88d6ff, 0xffc6da, 0x7bd7b6];
  colors.forEach((color, index) => {
    renderer.ellipse(x + index * 15, y + (index % 2) * 8, 14, 9, hex(color, 0.86), 14);
  });
  renderer.rect(x - 8, y + 14, 72, 9, hex(0x497a4d, 0.72));
}

function drawPixelCrystal(renderer, x, y, scale, time) {
  const s = scale;
  const shine = 0.72 + Math.sin(time * 2.5) * 0.14;
  renderer.polygon([x, y - 62 * s, x + 30 * s, y - 14 * s, x, y + 2 * s, x - 28 * s, y - 14 * s], hex(0x83e6ff, shine));
  renderer.polygon([x, y - 62 * s, x + 10 * s, y - 12 * s, x, y + 2 * s], hex(0xffffff, 0.42));
  renderer.polygon([x - 28 * s, y - 14 * s, x, y + 2 * s, x - 44 * s, y + 10 * s], hex(0x276ab3, 0.82));
  renderer.polygon([x + 30 * s, y - 14 * s, x, y + 2 * s, x + 45 * s, y + 8 * s], hex(0x4a8ed2, 0.76));
  renderer.rect(x - 30 * s, y + 8 * s, 60 * s, 8 * s, hex(0x294a78, 0.5));
}

class WebGlPixelRenderer {
  constructor(canvas, world) {
    this.canvas = canvas;
    this.width = world.width;
    this.height = world.height;
    this.gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance'
    });

    if (!this.gl) {
      throw new Error('WebGL is not available in this browser.');
    }

    const gl = this.gl;
    this.program = createProgram(gl, vertexSource, fragmentSource);
    this.position = gl.getAttribLocation(this.program, 'a_position');
    this.texCoord = gl.getAttribLocation(this.program, 'a_texCoord');
    this.color = gl.getAttribLocation(this.program, 'a_color');
    this.resolution = gl.getUniformLocation(this.program, 'u_resolution');
    this.useTexture = gl.getUniformLocation(this.program, 'u_useTexture');
    this.buffer = gl.createBuffer();
    this.whiteTexture = this.createSolidTexture([255, 255, 255, 255]);

    gl.viewport(0, 0, this.width, this.height);
    gl.useProgram(this.program);
    gl.uniform2f(this.resolution, this.width, this.height);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
  }

  clear(color) {
    const gl = this.gl;
    gl.viewport(0, 0, this.width, this.height);
    gl.clearColor(color[0], color[1], color[2], color[3]);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }

  rect(x, y, width, height, color) {
    this.quad(x, y, width, height, color);
  }

  line(x1, y1, x2, y2, color, thickness = 1) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const length = Math.hypot(dx, dy) || 1;
    const nx = (-dy / length) * thickness * 0.5;
    const ny = (dx / length) * thickness * 0.5;
    this.polygon([
      x1 + nx,
      y1 + ny,
      x2 + nx,
      y2 + ny,
      x2 - nx,
      y2 - ny,
      x1 - nx,
      y1 - ny
    ], color);
  }

  polyline(points, color, thickness = 1) {
    for (let index = 0; index < points.length - 2; index += 2) {
      this.line(points[index], points[index + 1], points[index + 2], points[index + 3], color, thickness);
    }
  }

  ellipse(cx, cy, rx, ry, color, segments = 28) {
    const points = [];
    for (let index = 0; index < segments; index += 1) {
      const angle = (Math.PI * 2 * index) / segments;
      points.push(cx + Math.cos(angle) * rx, cy + Math.sin(angle) * ry);
    }
    this.polygon(points, color);
  }

  polygon(points, color) {
    const vertices = [];
    for (let index = 2; index < points.length / 2; index += 1) {
      pushVertex(vertices, points[0], points[1], 0, 0, color);
      pushVertex(vertices, points[(index - 1) * 2], points[(index - 1) * 2 + 1], 0, 0, color);
      pushVertex(vertices, points[index * 2], points[index * 2 + 1], 0, 0, color);
    }
    this.draw(vertices, this.whiteTexture, 0);
  }

  quad(x, y, width, height, color) {
    const vertices = [];
    pushQuad(vertices, x, y, width, height, color, 0, 0, 1, 1);
    this.draw(vertices, this.whiteTexture, 0);
  }

  texture(texture, x, y, width, height, options = {}) {
    const {
      anchorX = 0,
      anchorY = 0,
      alpha = 1
    } = options;
    const left = x - width * anchorX;
    const top = y - height * anchorY;
    const vertices = [];
    pushQuad(vertices, left, top, width, height, [1, 1, 1, alpha], 0, 0, 1, 1);
    this.draw(vertices, texture, 1);
  }

  createSolidTexture([r, g, b, a]) {
    const gl = this.gl;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([r, g, b, a])
    );
    texture.width = 1;
    texture.height = 1;
    return texture;
  }

  createImageTexture(image) {
    const gl = this.gl;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    texture.width = image.naturalWidth || image.width;
    texture.height = image.naturalHeight || image.height;
    return texture;
  }

  createTextTexture(text, options) {
    const {
      width,
      height,
      fontSize = 12,
      color = '#ffffff',
      weight = 700,
      align = 'center'
    } = options;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    context.clearRect(0, 0, width, height);
    context.fillStyle = color;
    context.font = `${weight} ${fontSize}px "Trebuchet MS", "PingFang SC", "Microsoft YaHei", sans-serif`;
    context.textAlign = align;
    context.textBaseline = 'middle';
    context.fillText(text, align === 'left' ? 0 : width / 2, height / 2);
    const texture = this.createImageTexture(canvas);
    texture.width = width;
    texture.height = height;
    return texture;
  }

  createSpeechTexture(lines) {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 58;
    const context = canvas.getContext('2d');
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#18304f';
    context.font = '800 19px "Trebuchet MS", "PingFang SC", "Microsoft YaHei", sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    lines.forEach((line, index) => {
      context.fillText(line, canvas.width / 2, 21 + index * 24);
    });
    const texture = this.createImageTexture(canvas);
    texture.width = canvas.width;
    texture.height = canvas.height;
    return texture;
  }

  createSignTexture(title, subtitle) {
    const canvas = document.createElement('canvas');
    canvas.width = 96;
    canvas.height = 48;
    const context = canvas.getContext('2d');
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = '900 19px "Trebuchet MS", "PingFang SC", "Microsoft YaHei", sans-serif';
    context.fillStyle = '#ffe47c';
    context.fillText(title, canvas.width / 2, 15);
    context.font = '800 17px "Trebuchet MS", "PingFang SC", "Microsoft YaHei", sans-serif';
    context.fillStyle = '#eef8ff';
    context.fillText(subtitle, canvas.width / 2, 36);
    const texture = this.createImageTexture(canvas);
    texture.width = canvas.width;
    texture.height = canvas.height;
    return texture;
  }

  draw(vertices, texture, useTexture) {
    if (!vertices.length) return;

    const gl = this.gl;
    gl.useProgram(this.program);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STREAM_DRAW);

    const stride = 8 * Float32Array.BYTES_PER_ELEMENT;
    gl.enableVertexAttribArray(this.position);
    gl.vertexAttribPointer(this.position, 2, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(this.texCoord);
    gl.vertexAttribPointer(this.texCoord, 2, gl.FLOAT, false, stride, 2 * Float32Array.BYTES_PER_ELEMENT);
    gl.enableVertexAttribArray(this.color);
    gl.vertexAttribPointer(this.color, 4, gl.FLOAT, false, stride, 4 * Float32Array.BYTES_PER_ELEMENT);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1f(this.useTexture, useTexture);
    gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 8);
  }

  destroy() {
    const gl = this.gl;
    if (!gl) return;
    gl.deleteBuffer(this.buffer);
    gl.deleteProgram(this.program);
    gl.deleteTexture(this.whiteTexture);
    this.gl = null;
  }
}

function pushQuad(vertices, x, y, width, height, color, u0, v0, u1, v1) {
  pushVertex(vertices, x, y, u0, v0, color);
  pushVertex(vertices, x + width, y, u1, v0, color);
  pushVertex(vertices, x + width, y + height, u1, v1, color);
  pushVertex(vertices, x, y, u0, v0, color);
  pushVertex(vertices, x + width, y + height, u1, v1, color);
  pushVertex(vertices, x, y + height, u0, v1, color);
}

function pushVertex(vertices, x, y, u, v, color) {
  vertices.push(x, y, u, v, color[0], color[1], color[2], color[3]);
}

function createProgram(gl, vertex, fragment) {
  const program = gl.createProgram();
  gl.attachShader(program, createShader(gl, gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, createShader(gl, gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`Unable to link WebGL program: ${message}`);
  }

  return program;
}

function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Unable to compile WebGL shader: ${message}`);
  }

  return shader;
}

const vertexSource = `
attribute vec2 a_position;
attribute vec2 a_texCoord;
attribute vec4 a_color;

uniform vec2 u_resolution;

varying vec2 v_texCoord;
varying vec4 v_color;

void main() {
  vec2 zeroToOne = a_position / u_resolution;
  vec2 clipSpace = zeroToOne * 2.0 - 1.0;
  gl_Position = vec4(clipSpace * vec2(1.0, -1.0), 0.0, 1.0);
  v_texCoord = a_texCoord;
  v_color = a_color;
}
`;

const fragmentSource = `
precision mediump float;

uniform sampler2D u_texture;
uniform float u_useTexture;

varying vec2 v_texCoord;
varying vec4 v_color;

void main() {
  vec4 textureColor = texture2D(u_texture, v_texCoord) * v_color;
  vec4 flatColor = v_color;
  vec4 color = mix(flatColor, textureColor, u_useTexture);
  if (color.a < 0.01) {
    discard;
  }
  gl_FragColor = color;
}
`;
