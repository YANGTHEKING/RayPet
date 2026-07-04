import { useEffect, useMemo, useState } from 'react';
import {
  lightingThemes,
  memoryCards,
  spots,
  statDefs,
  styles,
  supportItems,
  wallMessages
} from './data.js';
import {
  beginSongStream,
  clearSavedState,
  completeReview,
  createInitialState,
  getCurrentDirectorScene,
  getLockedMemoryCards,
  getUnlockedMemoryCards,
  isDayPlanReady,
  loadState,
  openSongSetup,
  prepareAtSpot,
  purchaseSupportItem,
  resetAll,
  resolveDirectorChoice,
  restartWeek,
  saveState,
  selectTwo,
  setMuted,
  styleNames
} from './gameState.js';
import PixelWorld from './PixelWorld.jsx';

const sprite = (name) => `/assets/sprites/${name}.png`;
const pixelComponent = (name) => `/assets/pixel-components/${name}.png`;

const referenceSliceScenes = {
  day: {
    width: 993,
    height: 906,
    alt: '光之海湾白天场景组件切片',
    slices: [
      ['sky-ocean-backdrop', 0, 0, 993, 320],
      ['harbor-plaza', 50, 300, 930, 590],
      ['practice-room', 68, 228, 265, 290],
      ['seaside-dock', 365, 225, 300, 260],
      ['prop-shop', 690, 202, 250, 315],
      ['message-wall', 62, 585, 245, 190],
      ['record-cabin', 590, 568, 285, 245],
      ['ray-and-speech', 386, 548, 230, 280],
      ['sign-practice', 145, 90, 130, 125],
      ['sign-seaside', 452, 60, 135, 128],
      ['sign-prop', 753, 86, 128, 126],
      ['sign-wall', 108, 413, 128, 122],
      ['sign-record', 724, 413, 127, 125],
      ['foreground-foam', 0, 760, 993, 146]
    ]
  },
  setup: {
    width: 1487,
    height: 1058,
    alt: '夜晚前筹备参考界面组件切片',
    slices: [
      ['top-hud', 10, 10, 1467, 98],
      ['left-nav', 12, 140, 96, 600],
      ['map-area', 110, 130, 1018, 640],
      ['right-log-panel', 1147, 134, 322, 612],
      ['bottom-style-panel', 14, 768, 548, 252],
      ['bottom-support-panel', 575, 771, 510, 248],
      ['next-stream-panel', 1150, 785, 320, 246],
      ['map-spot-seaside', 265, 178, 150, 118],
      ['map-spot-prop', 500, 144, 180, 155],
      ['map-spot-wall', 835, 195, 205, 170],
      ['map-spot-practice', 195, 478, 230, 210],
      ['map-spot-ray', 484, 416, 202, 238],
      ['map-spot-record', 884, 480, 225, 210],
      ['style-card-healing', 28, 823, 96, 150],
      ['style-card-burning', 133, 823, 96, 150],
      ['style-card-denpa', 239, 823, 96, 150],
      ['style-card-narrative', 344, 823, 96, 150],
      ['style-card-starsea', 450, 823, 96, 150],
      ['support-star-dust', 594, 824, 94, 146],
      ['support-bouquet', 704, 824, 94, 146],
      ['support-energy-drink', 815, 824, 94, 146],
      ['support-glow-stick', 927, 824, 94, 146],
      ['start-button', 1163, 943, 204, 62],
      ['schedule-button', 1380, 943, 88, 62]
    ]
  },
  night: {
    width: 1487,
    height: 1058,
    alt: '夜晚星光歌回舞台组件切片',
    slices: [
      ['top-hud', 10, 10, 1467, 98],
      ['stream-title-badge', 18, 124, 198, 92],
      ['stage-field', 42, 122, 968, 710],
      ['stage-backdrop', 150, 123, 780, 385],
      ['stage-ray', 430, 356, 220, 255],
      ['audience-glowsticks', 190, 700, 790, 138],
      ['dock-left-foreground', 0, 650, 210, 215],
      ['live-chat-panel', 1038, 128, 430, 345],
      ['director-panel', 1038, 488, 430, 340],
      ['feedback-preview-panel', 1038, 844, 430, 196],
      ['mood-card', 112, 914, 218, 102],
      ['style-choice-strip', 342, 912, 456, 104],
      ['choice-button-1', 1070, 670, 370, 51],
      ['choice-button-2', 1070, 732, 370, 51],
      ['choice-button-3', 1070, 792, 370, 51],
      ['top-action-record', 1170, 40, 105, 48],
      ['top-action-mute', 1292, 40, 84, 48],
      ['top-action-reset', 1388, 40, 72, 48]
    ]
  }
};

const statIcon = {
  vocal: '♪',
  inspiration: '✺',
  mood: '★',
  heat: '♥'
};

const logSeed = [
  '星海七日开始了。今天先替小光Ray准备第一场星光歌回。',
  '留言墙：后援小助手整理了今天的来信，粉丝热度悄悄升高。（粉丝热度 +2）',
  '海边：远处的船灯排成了副歌的形状，灵感被轻轻接住。（灵感 +2）',
  '练歌房：小光Ray把尾音收得很稳，窗边的星灯跟着亮了一下。（歌力 +2）'
];

const referenceShellPhases = new Set(['songSetup', 'night']);

const setupStyleHotspots = [
  { id: 'healing', left: '1.9%', top: '77.8%', width: '6.6%', height: '13.9%' },
  { id: 'burning', left: '8.8%', top: '77.8%', width: '6.6%', height: '13.9%' },
  { id: 'denpa', left: '15.6%', top: '77.8%', width: '6.6%', height: '13.9%' },
  { id: 'narrative', left: '22.4%', top: '77.8%', width: '6.6%', height: '13.9%' },
  { id: 'starsea', left: '29.6%', top: '77.8%', width: '6.6%', height: '13.9%' }
];

const setupNavHotspots = [
  { id: 'overview', label: '总览', left: '1.5%', top: '15.4%', width: '4.7%', height: '7.8%' },
  { id: 'songPrep', label: '歌回准备', left: '1.5%', top: '25%', width: '4.7%', height: '7.8%' },
  { id: 'skills', label: '技能成长', left: '1.5%', top: '33.5%', width: '4.7%', height: '7.8%' },
  { id: 'fans', label: '粉丝互动', left: '1.5%', top: '42.1%', width: '4.7%', height: '7.8%' },
  { id: 'memory', label: '记忆卡册', left: '1.5%', top: '50.7%', width: '4.7%', height: '7.8%' },
  { id: 'achievements', label: '成就', left: '1.5%', top: '59.3%', width: '4.7%', height: '7.8%' }
];

const setupMapHotspots = [
  { id: 'seaside', label: '海边', left: '20.1%', top: '17.6%', width: '4.8%', height: '5.9%' },
  { id: 'prop', label: '道具店', left: '36.1%', top: '14.7%', width: '6.2%', height: '6%' },
  { id: 'wall', label: '留言墙', left: '56.2%', top: '20.3%', width: '6.3%', height: '5.9%' },
  { id: 'practice', label: '练歌房', left: '13.1%', top: '46.1%', width: '5.8%', height: '6%' },
  { id: 'ray', label: '小光Ray', left: '32.4%', top: '39.5%', width: '13.4%', height: '22.6%' },
  { id: 'record', label: '唱片小屋', left: '59.6%', top: '46.5%', width: '7.6%', height: '6%' }
];

const setupSupportHotspots = [
  { id: 'starDust', label: '应援星尘', left: '38.7%', top: '78.2%', width: '6.9%', height: '13.8%' },
  { id: 'starBouquet', label: '星光花束', left: '46.4%', top: '78.2%', width: '6.9%', height: '13.8%' },
  { id: 'energyDrink', label: '活力饮料', left: '54.2%', top: '78.2%', width: '6.9%', height: '13.8%' },
  { id: 'glowStick', label: '应援光棒', left: '62.4%', top: '78.2%', width: '7.8%', height: '13.8%' }
];

const defaultSetupUi = {
  section: 'overview',
  mapSpot: 'ray',
  supportItem: null,
  panel: null
};

export default function App() {
  const [game, setGame] = useState(() => loadState());
  const [selectedStyles, setSelectedStyles] = useState([]);
  const [setupUi, setSetupUi] = useState(defaultSetupUi);
  const [finalDraft, setFinalDraft] = useState({
    styles: [],
    supportItem: 'starDust',
    lighting: 'starlit',
    message: wallMessages[0]
  });
  const [recordOpen, setRecordOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const audio = useAudio(game.muted);

  useEffect(() => {
    saveState(game);
  }, [game]);

  useEffect(() => {
    setCopied(false);
    if (game.phase === 'songSetup') {
      setSelectedStyles([]);
      setSetupUi(defaultSetupUi);
    }
    if (game.phase === 'final') {
      setFinalDraft((draft) => ({
        ...draft,
        styles: recommendedStyles(game),
        supportItem: firstAvailableSupportItem(game),
        message: wallMessages[(game.weekActions.length + game.day) % wallMessages.length]
      }));
    }
  }, [game.phase, game.day]);

  const apply = (next) => {
    audio.tick();
    setGame(next);
  };

  const handlePrepare = (spotId) => apply(prepareAtSpot(game, spotId));
  const handleStartSetup = () => apply(openSongSetup(game));
  const handleBeginSong = () => apply(beginSongStream(game, selectedStyles, {
    supportItem: setupUi.supportItem
  }));
  const handleDirectorChoice = (optionId) => apply(resolveDirectorChoice(game, optionId));
  const handleCompleteReview = () => apply(completeReview(game));
  const handleRestart = () => apply(restartWeek(game));
  const handleReset = () => {
    clearSavedState();
    apply(resetAll());
  };
  const handleToggleMute = () => apply(setMuted(game, !game.muted));
  const handlePurchaseSupportItem = (itemId) => apply(purchaseSupportItem(game, itemId));

  const handleSetupSection = (section, panel = section) => {
    audio.tick();
    setSetupUi((current) => ({ ...current, section, panel }));
  };

  const handleSetupMapSpot = (mapSpot) => {
    audio.tick();
    setSetupUi((current) => ({
      ...current,
      mapSpot,
      panel: mapSpot === 'record' ? null : `spot:${mapSpot}`
    }));
  };

  const handleSetupSupportItem = (supportItem) => {
    audio.tick();
    setSetupUi((current) => ({ ...current, supportItem }));
  };

  const handleCloseSetupPanel = () => {
    setSetupUi((current) => ({ ...current, panel: null }));
  };

  const handleMemorialStart = () => {
    apply(
      beginSongStream(game, finalDraft.styles, {
        supportItem: finalDraft.supportItem,
        lighting: finalDraft.lighting,
        message: finalDraft.message
      })
    );
  };

  const copyShareText = async () => {
    if (!game.shareCard) return;
    try {
      await navigator.clipboard.writeText(game.shareCard.text);
      setCopied(true);
      audio.tick();
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className={`app phase-${game.phase}`}>
      {!referenceShellPhases.has(game.phase) && (
        <TopHud
          game={game}
          onToggleMute={handleToggleMute}
          onOpenRecord={() => setRecordOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {game.phase === 'day' && (
        <LightBayScene
          game={game}
          onPrepare={handlePrepare}
          onOpenRecord={() => setRecordOpen(true)}
          onStartSetup={handleStartSetup}
        />
      )}

      {game.phase === 'songSetup' && (
        <SongSetup
          game={game}
          selectedStyles={selectedStyles}
          setupUi={setupUi}
          onSelectStyle={(id) => setSelectedStyles((list) => selectTwo(list, id))}
          onBegin={handleBeginSong}
          onOpenRecord={() => setRecordOpen(true)}
          onSelectSection={handleSetupSection}
          onSelectMapSpot={handleSetupMapSpot}
          onSelectSupportItem={handleSetupSupportItem}
          onClosePanel={handleCloseSetupPanel}
          onPurchaseSupportItem={handlePurchaseSupportItem}
          onToggleMute={handleToggleMute}
          onReset={handleReset}
        />
      )}

      {game.phase === 'night' && (
        <NightStage
          game={game}
          onDirectorChoice={handleDirectorChoice}
          onOpenRecord={() => setRecordOpen(true)}
          onToggleMute={handleToggleMute}
          onReset={handleReset}
        />
      )}

      {game.phase === 'review' && (
        <AfterglowReview game={game} onNextDay={handleCompleteReview} />
      )}

      {game.phase === 'final' && (
        <FinalArrangement
          game={game}
          draft={finalDraft}
          setDraft={setFinalDraft}
          onStart={handleMemorialStart}
        />
      )}

      {game.phase === 'memorial' && (
        <MemorialEnding
          game={game}
          copied={copied}
          onCopy={copyShareText}
          onRestart={handleRestart}
          onOpenRecord={() => setRecordOpen(true)}
        />
      )}

      <RecordCabin open={recordOpen} game={game} onClose={() => setRecordOpen(false)} />
      <SettingsModal
        open={settingsOpen}
        game={game}
        onClose={() => setSettingsOpen(false)}
        onToggleMute={handleToggleMute}
        onRestart={handleRestart}
        onReset={handleReset}
      />
    </div>
  );
}

function TopHud({ game, onToggleMute, onOpenRecord, onOpenSettings }) {
  return (
    <header className="top-hud">
      <div className="identity-chip">
        <img src={sprite('reference-hud-avatar')} alt="" />
        <div>
          <strong>光之海湾</strong>
          <em>RayPet</em>
          <span>星海七日 · 第 {game.day} 天</span>
        </div>
      </div>

      <div className="action-meter" aria-label={`剩余行动点 ${game.actionPoints}`}>
        <span>行动点</span>
        <div className="pips">
          {[0, 1, 2].map((pip) => (
            <i key={pip} className={pip < game.actionPoints ? 'filled' : ''} />
          ))}
        </div>
        <b>{game.actionPoints}/3</b>
      </div>

      <div className="stat-strip">
        {statDefs.map((stat) => (
          <div className="stat-pill" key={stat.key}>
            <span><i>{statIcon[stat.key]}</i>{stat.label}</span>
            <b><i>{statIcon[stat.key]}</i>{game.stats[stat.key]}</b>
            <meter min="0" max="12" value={game.stats[stat.key]} />
          </div>
        ))}
      </div>

      <nav className="hud-actions" aria-label="工具">
        <button type="button" onClick={onOpenRecord}>
          <i>♫</i>
          <span>唱片小屋</span>
        </button>
        <button type="button" onClick={onToggleMute}>
          <i>{game.muted ? '▶' : '◆'}</i>
          <span>{game.muted ? '开声音' : '静音'}</span>
        </button>
        <button type="button" onClick={onOpenSettings}>
          <i>⚙</i>
          <span>设置</span>
        </button>
      </nav>
    </header>
  );
}

function LightBayScene({ game, onPrepare, onOpenRecord, onStartSetup }) {
  const dayReady = isDayPlanReady(game);

  return (
    <main className="day-layout">
      <section className="bay-scene pixel-scene" aria-label="光之海湾白天筹备">
        <PixelWorld mode="day" game={game} spots={spots} onPrepare={onPrepare} />
        <PixelComponentScene scene="day" />
        {dayReady && (
          <div className="pixel-scene-cta">
            <button type="button" className="scene-next" onClick={onStartSetup}>
              {game.day === 7 ? '去最终编排' : '去夜晚歌回'}
            </button>
          </div>
        )}
      </section>

      <aside className="day-panel">
        <div className="panel-block">
          <h1><span>✦</span> 白天筹备</h1>
          <p>选择 3 个筹备地点，为今晚的星光歌回积累歌力、灵感、舞台氛围和粉丝热度。</p>
        </div>

        <div className="spot-grid">
          {spots.map((spot) => (
            <button
              type="button"
              key={spot.id}
              className="spot-card"
              disabled={game.actionPoints <= 0}
              onClick={() => onPrepare(spot.id)}
            >
              <img src={sprite(spot.asset)} alt="" />
              <span>{spot.label}</span>
              <small>{spot.short} · {statLabel(spot.stat)}</small>
            </button>
          ))}
        </div>

        <Logbook log={game.log} />

        <div className="day-actions">
          <button type="button" className="secondary" onClick={onOpenRecord}>
            查看回忆卡
          </button>
          <button
            type="button"
            className="primary"
            disabled={!dayReady}
            onClick={onStartSetup}
          >
            {game.day === 7 ? '进入最终歌单编排' : '进入夜晚歌回'}
          </button>
        </div>
      </aside>
    </main>
  );
}

function SongSetup({
  game,
  selectedStyles,
  setupUi,
  onSelectStyle,
  onBegin,
  onOpenRecord,
  onSelectSection,
  onSelectMapSpot,
  onSelectSupportItem,
  onClosePanel,
  onPurchaseSupportItem,
  onToggleMute,
  onReset
}) {
  const canBegin = selectedStyles.length === 2 && Boolean(setupUi.supportItem);

  return (
    <main
      className="reference-flow-screen setup-reference"
      aria-label="夜晚前筹备与曲风选择"
      data-selected-section={setupUi.section}
      data-selected-map-spot={setupUi.mapSpot}
      data-selected-support={setupUi.supportItem ?? ''}
      data-selected-styles={selectedStyles.join(' ')}
      data-star-crystals={game.starCrystals}
      data-inventory-star-dust={game.inventory?.starDust ?? 0}
      data-inventory-star-bouquet={game.inventory?.starBouquet ?? 0}
      data-inventory-energy-drink={game.inventory?.energyDrink ?? 0}
      data-inventory-glow-stick={game.inventory?.glowStick ?? 0}
    >
      <PixelComponentScene scene="setup" selectedStyles={selectedStyles} />
      <div className="reference-hotspots">
        {setupNavHotspots.map((hotspot) => (
          <button
            type="button"
            key={hotspot.id}
            className={`reference-hotspot setup-nav-hotspot ${setupUi.section === hotspot.id ? 'selected' : ''}`}
            style={{
              left: hotspot.left,
              top: hotspot.top,
              width: hotspot.width,
              height: hotspot.height
            }}
            aria-label={`打开${hotspot.label}`}
            onClick={() => {
              onSelectSection(hotspot.id, hotspot.id === 'memory' ? null : hotspot.id);
              if (hotspot.id === 'memory') onOpenRecord();
            }}
          />
        ))}
        {setupMapHotspots.map((hotspot) => (
          <button
            type="button"
            key={hotspot.id}
            className={`reference-hotspot setup-map-hotspot ${setupUi.mapSpot === hotspot.id ? 'selected' : ''}`}
            style={{
              left: hotspot.left,
              top: hotspot.top,
              width: hotspot.width,
              height: hotspot.height
            }}
            aria-label={hotspot.id === 'record' ? '打开唱片小屋' : `查看地点 ${hotspot.label}`}
            onClick={() => {
              onSelectMapSpot(hotspot.id);
              if (hotspot.id === 'record') onOpenRecord();
            }}
          />
        ))}
        {setupStyleHotspots.map((hotspot) => (
          <button
            type="button"
            key={hotspot.id}
            className={`reference-hotspot setup-style-hotspot ${selectedStyles.includes(hotspot.id) ? 'selected' : ''}`}
            style={{
              left: hotspot.left,
              top: hotspot.top,
              width: hotspot.width,
              height: hotspot.height
            }}
            data-style-id={hotspot.id}
            aria-label={`选择曲风 ${styles.find((style) => style.id === hotspot.id)?.label ?? hotspot.id}`}
            onClick={() => onSelectStyle(hotspot.id)}
          />
        ))}
        {setupSupportHotspots.map((hotspot) => (
          <button
            type="button"
            key={hotspot.id}
            className={`reference-hotspot setup-support-hotspot ${setupUi.supportItem === hotspot.id ? 'selected' : ''}`}
            style={{
              left: hotspot.left,
              top: hotspot.top,
              width: hotspot.width,
              height: hotspot.height
            }}
            aria-label={`选择支援道具 ${hotspot.label}`}
            onClick={() => onSelectSupportItem(hotspot.id)}
          />
        ))}
        <button
          type="button"
          className="reference-hotspot setup-start-hotspot"
          disabled={!canBegin}
          onClick={onBegin}
          aria-label="开始筹备"
        />
        <button
          type="button"
          className="reference-hotspot setup-log-hotspot"
          onClick={() => onSelectSection('log')}
          aria-label="查看全部日志"
        />
        <button
          type="button"
          className="reference-hotspot setup-schedule-hotspot"
          onClick={() => onSelectSection('schedule')}
          aria-label="打开安排表"
        />
        <button
          type="button"
          className="reference-hotspot setup-shop-hotspot"
          onClick={() => onSelectSection('shop')}
          aria-label="打开星晶商店"
        />
        <button
          type="button"
          className="reference-hotspot setup-settings-hotspot"
          onClick={() => onSelectSection('settings')}
          aria-label="打开设置"
        />
        <button
          type="button"
          className="reference-hotspot setup-style-info-hotspot"
          onClick={() => onSelectSection('styleInfo')}
          aria-label="查看曲风说明"
        />
        <button
          type="button"
          className="reference-hotspot setup-support-info-hotspot"
          onClick={() => onSelectSection('supportInfo')}
          aria-label="查看支援道具说明"
        />
      </div>
      <SetupPanelModal
        panel={setupUi.panel}
        game={game}
        setupUi={setupUi}
        selectedStyles={selectedStyles}
        onClose={onClosePanel}
        onPurchaseSupportItem={onPurchaseSupportItem}
        onToggleMute={onToggleMute}
        onReset={onReset}
      />
    </main>
  );
}

function SetupPanelModal({
  panel,
  game,
  setupUi,
  selectedStyles,
  onClose,
  onPurchaseSupportItem,
  onToggleMute,
  onReset
}) {
  if (!panel) return null;

  const selectedSupport = setupUi.supportItem
    ? setupSupportHotspots.find((item) => item.id === setupUi.supportItem)?.label ?? '未选择'
    : '未选择';
  const selectedStyleText = styleNames(selectedStyles).join(' + ') || '未选择';
  const selectedMapSpot = panel.startsWith('spot:') ? panel.slice(5) : null;
  const selectedSpot = selectedMapSpot ? spots.find((spot) => spot.id === selectedMapSpot) : null;
  const content = selectedSpot
    ? createSpotPanel(selectedSpot)
    : selectedMapSpot
      ? createSpecialMapPanel(selectedMapSpot)
      : createSetupPanel(panel, game, selectedStyleText, selectedSupport);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={content.title}>
      <section className="record-modal setup-modal">
        <button type="button" className="close-button" onClick={onClose}>关闭</button>
        <p className="phase-label">{content.kicker}</p>
        <h1>{content.title}</h1>
        {content.lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
        {content.rows.length > 0 && (
          <ul className="setup-modal-list">
            {content.rows.map((row) => (
              <li key={row.label}>
                <strong>{row.label}</strong>
                <span>{row.value}</span>
              </li>
            ))}
          </ul>
        )}
        {panel === 'shop' && (
          <div className="shop-purchase-grid">
            {supportItems.map((item) => (
              <button
                type="button"
                key={item.id}
                disabled={(game.starCrystals ?? 0) < item.cost}
                onClick={() => onPurchaseSupportItem(item.id)}
                aria-label={`购买 ${item.label}`}
              >
                <img src={sprite(item.asset)} alt="" />
                <span>{item.label}</span>
                <small>{item.cost} 星晶 · 持有 {game.inventory?.[item.id] ?? 0}</small>
              </button>
            ))}
          </div>
        )}
        {panel === 'settings' && (
          <div className="setup-modal-actions">
            <button type="button" className="secondary" onClick={onToggleMute}>
              {game.muted ? '开启声音' : '静音'}
            </button>
            <button type="button" className="primary" onClick={onReset}>
              重开本周
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

function createSpotPanel(spot) {
  return {
    kicker: '地点情报',
    title: spot.label,
    lines: [
      `${spot.short}会提升${statLabel(spot.stat)}，也会让${styles.find((style) => style.id === spot.style)?.label ?? '对应'}曲风更熟悉。`,
      spot.feedback[0]
    ],
    rows: [
      { label: '主要收益', value: statLabel(spot.stat) },
      { label: '曲风倾向', value: styles.find((style) => style.id === spot.style)?.label ?? spot.style }
    ]
  };
}

function createSpecialMapPanel(mapSpot) {
  const panels = {
    ray: {
      kicker: '主角状态',
      title: '小光Ray',
      lines: ['今晚她会根据你选择的曲风和支援道具进入舞台。开场前可以再检查一次安排表。'],
      rows: [
        { label: '状态', value: '准备中' },
        { label: '提示', value: '支援道具会在开始筹备时消耗并转化为数值加成。' }
      ]
    }
  };

  return panels[mapSpot] ?? {
    kicker: '地点情报',
    title: mapSpot,
    lines: ['这个地点暂时只有入口，后续可以扩展成独立事件。'],
    rows: []
  };
}

function createSetupPanel(panel, game, selectedStyleText, selectedSupport) {
  const panels = {
    overview: {
      kicker: '今日总览',
      title: '总览',
      lines: ['白天筹备已经完成，今晚会把曲风、支援道具和现场安排带进歌回。'],
      rows: [
        { label: '今晚曲风', value: selectedStyleText },
        { label: '支援道具', value: selectedSupport },
        { label: '当前天数', value: `第 ${game.day} 天` }
      ]
    },
    songPrep: {
      kicker: '歌回准备',
      title: '歌回准备',
      lines: ['这里汇总今晚开播前的选择。开始筹备后会进入夜晚舞台。'],
      rows: [
        { label: '曲风', value: selectedStyleText },
        { label: '道具', value: selectedSupport },
        { label: '预计开场', value: '21:00' }
      ]
    },
    skills: {
      kicker: '成长记录',
      title: '技能成长',
      lines: ['白天行动会累积不同曲风熟练度，影响推荐曲风。'],
      rows: styles.map((style) => ({
        label: style.label,
        value: `${game.styleFamiliarity[style.id] ?? 0}`
      }))
    },
    fans: {
      kicker: '互动状态',
      title: '粉丝互动',
      lines: ['粉丝热度越高，夜晚弹幕和结算时的回忆解锁越容易被点亮。'],
      rows: [
        { label: '粉丝热度', value: `${game.stats.heat}` },
        { label: '最近留言', value: wallMessages[(game.weekActions.length + game.day) % wallMessages.length] }
      ]
    },
    achievements: {
      kicker: '收集进度',
      title: '成就',
      lines: ['成就会随着回忆卡、七日流程和不同歌回路线逐步打开。'],
      rows: [
        { label: '回忆卡', value: `${game.unlockedMemoryIds.length} / ${memoryCards.length}` },
        { label: '今日行动', value: `${game.dailyActions.length} / 3` }
      ]
    },
    log: {
      kicker: '今日筹备日志',
      title: '今日筹备日志',
      lines: ['今天的行动按时间顺序收在这里。'],
      rows: game.log.map((entry, index) => ({
        label: `${index + 1}`,
        value: entry
      }))
    },
    schedule: {
      kicker: '安排表',
      title: '今晚安排表',
      lines: ['今晚歌回以治愈、叙事和互动段落为核心，按状态可以临场调整。'],
      rows: [
        { label: '20:30', value: '开播前检查灯光与麦克风' },
        { label: '21:00', value: '星光歌回开场' },
        { label: '21:15', value: '读一条留言再进入第二首' },
        { label: '21:40', value: '安可与回忆卡结算' }
      ]
    },
    shop: {
      kicker: '星晶商店',
      title: '星晶商店',
      lines: ['星晶可以购买今晚的支援道具。购买后库存会增加，开始筹备时选择的道具会被消耗并转成数值加成。'],
      rows: [
        { label: '星晶余额', value: `${game.starCrystals ?? 0}` },
        { label: '当前选择', value: selectedSupport }
      ]
    },
    settings: {
      kicker: '系统',
      title: '设置',
      lines: ['这里集中处理声音和重开操作，避免筹备页齿轮直接清档。'],
      rows: [
        { label: '声音', value: game.muted ? '已静音' : '已开启' },
        { label: '进度', value: `第 ${game.day} 天` }
      ]
    },
    styleInfo: {
      kicker: '曲风说明',
      title: '曲风说明',
      lines: ['每晚选择两个曲风。不同组合会影响夜晚反馈、弹幕氛围和回忆卡解锁。'],
      rows: styles.map((style) => ({
        label: style.label,
        value: statLabel(style.stat)
      }))
    },
    supportInfo: {
      kicker: '支援道具',
      title: '支援道具说明',
      lines: ['支援道具代表今晚粉丝和后勤的加成方向，后续可扩展为真实数值加成。'],
      rows: setupSupportHotspots.map((item) => ({
        label: item.label,
        value: `${supportItems.find((support) => support.id === item.id)?.cost ?? 0} 星晶 · ${
          item.id === 'energyDrink' ? '歌力加成' : '舞台表现加成'
        }`
      }))
    }
  };

  return panels[panel] ?? panels.overview;
}

function PixelComponentScene({ scene, selectedStyles = [] }) {
  const config = referenceSliceScenes[scene];
  if (!config) return null;

  return (
    <div
      className="pixel-component-scene reference-slice-scene"
      role="img"
      aria-label={config.alt}
      data-reference-scene={scene}
      data-pixel-component-scene={scene}
      data-reference-slice-count={config.slices.length}
      data-pixel-component-count={config.slices.length}
    >
      {config.slices.map(([name, x, y, width, height]) => {
        const componentName = scene === 'setup' && name === 'style-card-healing' && !selectedStyles.includes('healing')
          ? 'style-card-healing-idle'
          : name;
        return (
          <img
            key={name}
            className="pixel-component-slice reference-flow-slice"
            src={pixelComponent(`${scene}/${componentName}`)}
            alt=""
            draggable="false"
            data-slice-name={name}
            data-component-name={componentName}
            style={{
              left: `${(x / config.width) * 100}%`,
              top: `${(y / config.height) * 100}%`,
              width: `${(width / config.width) * 100}%`,
              height: `${(height / config.height) * 100}%`
            }}
          />
        );
      })}
    </div>
  );
}

function NightStage({ game, onDirectorChoice, onOpenRecord, onToggleMute, onReset }) {
  const scene = getCurrentDirectorScene(game);

  return (
    <main
      className="reference-flow-screen night-reference"
      aria-label="星光歌回夜晚舞台"
      data-segment-index={game.currentStream?.segmentIndex ?? 0}
      data-support-item={game.currentStream?.supportItem ?? ''}
      data-styles={(game.currentStream?.styles ?? []).join(' ')}
      data-lighting={game.currentStream?.lighting ?? ''}
    >
      <PixelComponentScene scene="night" />
      <div className="reference-hotspots">
        {scene?.options.map((option, index) => (
          <button
            type="button"
            key={option.id}
            className={`reference-hotspot night-choice-hotspot night-choice-${index}`}
            onClick={() => onDirectorChoice(option.id)}
            aria-label={option.label}
          />
        ))}
        <button
          type="button"
          className="reference-hotspot night-record-hotspot"
          onClick={onOpenRecord}
          aria-label="打开唱片小屋"
        />
        <button
          type="button"
          className="reference-hotspot night-mute-hotspot"
          onClick={onToggleMute}
          aria-label="静音切换"
        />
        <button
          type="button"
          className="reference-hotspot night-reset-hotspot"
          onClick={onReset}
          aria-label="重开"
        />
      </div>
    </main>
  );
}

function AfterglowReview({ game, onNextDay }) {
  const unlocked = memoryCards.filter((card) => game.lastUnlockIds.includes(card.id));
  const selectedNames = styleNames(game.currentStream?.styles ?? []);

  return (
    <main className="review-layout">
      <section className="review-card">
        <p className="phase-label">余光复盘</p>
        <h1>第 {game.day} 天的歌回结束了</h1>
        <p>今晚曲风是 {selectedNames.join(' + ')}。弹幕慢慢散去，但舞台边缘还留着一点星光。</p>

        <div className="review-stats">
          {statDefs.map((stat) => (
            <div key={stat.key}>
              <span>{stat.label}</span>
              <strong>{game.stats[stat.key]}</strong>
            </div>
          ))}
        </div>

        <section className="unlock-section">
          <h2>{unlocked.length ? '新回忆卡' : '今晚没有新卡，但准备没有白费'}</h2>
          <div className="memory-row">
            {(unlocked.length ? unlocked : getUnlockedMemoryCards(game).slice(-3)).map((card) => (
              <MemoryCard card={card} locked={false} key={card.id} />
            ))}
          </div>
        </section>

        <button type="button" className="primary" onClick={onNextDay}>
          前往第 {game.day + 1} 天
        </button>
      </section>
    </main>
  );
}

function FinalArrangement({ game, draft, setDraft, onStart }) {
  const availableItems = supportItems.filter((item) => (game.inventory?.[item.id] ?? 0) > 0);

  return (
    <main className="final-layout">
      <section className="final-card">
        <p className="phase-label">最终歌单编排</p>
        <h1>为星海纪念歌回做最后准备</h1>
        <p>选择两个曲风、一个应援物、一种灯光和一条想读的留言。这一场没有坏结局，只有不同风味的纪念。</p>

        <div className="arrangement-grid">
          <div>
            <h2>曲风</h2>
            <StylePicker
              selected={draft.styles}
              onSelect={(id) => setDraft((next) => ({ ...next, styles: selectTwo(next.styles, id) }))}
            />
          </div>

          <div>
            <h2>应援物</h2>
            <div className="token-grid">
              {availableItems.map((item) => (
                <button
                  type="button"
                  className={draft.supportItem === item.id ? 'selected' : ''}
                  key={item.id}
                  onClick={() => setDraft((next) => ({ ...next, supportItem: item.id }))}
                >
                  <img src={sprite(item.asset)} alt="" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h2>灯光</h2>
            <div className="segmented">
              {lightingThemes.map((light) => (
                <button
                  type="button"
                  className={draft.lighting === light.id ? 'selected' : ''}
                  key={light.id}
                  onClick={() => setDraft((next) => ({ ...next, lighting: light.id }))}
                >
                  {light.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h2>想读的留言</h2>
            <select
              value={draft.message}
              onChange={(event) => setDraft((next) => ({ ...next, message: event.target.value }))}
            >
              {wallMessages.map((message) => (
                <option value={message} key={message}>{message}</option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          className="primary"
          disabled={draft.styles.length !== 2}
          onClick={onStart}
        >
          开始星海纪念歌回
        </button>
      </section>
    </main>
  );
}

function MemorialEnding({ game, copied, onCopy, onRestart, onOpenRecord }) {
  const share = game.shareCard;
  const ending = game.memorialEnding;

  return (
    <main className="memorial-layout">
      <section className="ending-card">
        <p className="phase-label">纪念结局</p>
        <h1>{ending?.title}</h1>
        <p>{ending?.line}</p>
        <small>{ending?.condition}</small>

        <h2>纪念分享卡</h2>
        <div className="share-card">
          <img src={sprite('share-frame')} alt="" />
          <div className="share-content">
            <span>{share?.subtitle}</span>
            <strong>{share?.title}</strong>
            <p>最终曲风：{share?.styles}</p>
            <p>回忆卡：{share?.memories} / {memoryCards.length}</p>
            <em>{share?.line}</em>
          </div>
        </div>

        <div className="day-actions">
          <button type="button" className="secondary" onClick={onOpenRecord}>查看回忆卡</button>
          <button type="button" className="secondary" onClick={onCopy}>
            {copied ? '已复制' : '复制纪念文案'}
          </button>
          <button type="button" className="primary" onClick={onRestart}>带着回忆再来一周</button>
        </div>
      </section>
    </main>
  );
}

function RecordCabin({ open, game, onClose }) {
  const unlocked = getUnlockedMemoryCards(game);
  const locked = getLockedMemoryCards(game);

  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="唱片小屋">
      <section className="record-modal">
        <button type="button" className="close-button" onClick={onClose}>关闭</button>
        <div className="record-intro">
          <img src={sprite('ray-singing')} alt="" />
          <div>
            <p className="phase-label">唱片小屋</p>
            <h1>小光Ray · 星光歌回筹备档案</h1>
            <p>
              这里记录她在光之海湾的歌回、曲风和回忆。首版使用原创像素化二创表达，
              之后可以在授权素材到位后替换成正式立绘、语音或歌曲片段。
            </p>
            <div className="link-row">
              <a
                href="https://www.douyin.com/user/MS4wLjABAAAAkwcXOTRufs1dyAMAzdRzY-dxqD5TueLXnCN33-h7Y85iFkCe1UlaF48PKx1iXw_O?from_tab_name=main&vid=7652994820092368881"
                target="_blank"
                rel="noreferrer"
              >
                抖音入口
              </a>
              <a href="https://www.bilibili.com/" target="_blank" rel="noreferrer">歌单占位</a>
            </div>
          </div>
        </div>

        <h2>回忆卡 {unlocked.length} / {memoryCards.length}</h2>
        <div className="memory-grid">
          {unlocked.map((card) => <MemoryCard key={card.id} card={card} locked={false} />)}
          {locked.map((card) => <MemoryCard key={card.id} card={card} locked />)}
        </div>
      </section>
    </div>
  );
}

function SettingsModal({ open, game, onClose, onToggleMute, onRestart, onReset }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="设置">
      <section className="record-modal setup-modal">
        <button type="button" className="close-button" onClick={onClose}>关闭</button>
        <p className="phase-label">系统</p>
        <h1>设置</h1>
        <p>这里集中处理声音和重开操作。打开设置本身不会改变当前进度。</p>
        <ul className="setup-modal-list">
          <li>
            <strong>声音</strong>
            <span>{game.muted ? '已静音' : '已开启'}</span>
          </li>
          <li>
            <strong>进度</strong>
            <span>第 {game.day} 天 · {game.phase}</span>
          </li>
          <li>
            <strong>星晶</strong>
            <span>{game.starCrystals ?? 0}</span>
          </li>
        </ul>
        <div className="setup-modal-actions">
          <button type="button" className="secondary" onClick={onToggleMute}>
            {game.muted ? '开启声音' : '静音'}
          </button>
          <button type="button" className="secondary" onClick={onRestart}>
            重开本周
          </button>
          <button type="button" className="primary" onClick={onReset}>
            清空全部进度
          </button>
        </div>
      </section>
    </div>
  );
}

function StylePicker({ selected, onSelect }) {
  return (
    <div className="style-grid">
      {styles.map((style) => (
        <button
          type="button"
          key={style.id}
          className={selected.includes(style.id) ? 'selected' : ''}
          onClick={() => onSelect(style.id)}
        >
          <img src={sprite(style.asset)} alt="" />
          <span>{style.label}</span>
        </button>
      ))}
    </div>
  );
}

function MemoryCard({ card, locked }) {
  return (
    <article className={`memory-card ${locked ? 'locked' : ''}`}>
      <img src={sprite(card.art)} alt="" />
      <div>
        <strong>{locked ? '未解锁回忆' : card.title}</strong>
        <p>{locked ? card.hint : card.body}</p>
      </div>
    </article>
  );
}

function Logbook({ log }) {
  const visibleLog = log.length >= 4 ? log.slice(-4) : [...logSeed.slice(0, 4 - log.length), ...log];

  return (
    <section className="logbook" aria-label="筹备日志">
      <h2>今日筹备日志</h2>
      <ol>
        {visibleLog.map((entry, index) => (
          <li key={`${entry}-${index}`}>
            <span>{['10:00', '10:05', '10:12', '10:18'][index] ?? '10:30'}</span>
            <i>{['✦', '▣', '♪', '▣'][index] ?? '✦'}</i>
            <p>{entry}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function recommendedStyles(game) {
  return Object.entries(game.styleFamiliarity)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([id]) => id);
}

function firstAvailableSupportItem(game) {
  return supportItems.find((item) => (game.inventory?.[item.id] ?? 0) > 0)?.id ?? 'starDust';
}

function statLabel(key) {
  return statDefs.find((stat) => stat.key === key)?.label ?? key;
}

function useAudio(muted) {
  const [context, setContext] = useState(null);

  return useMemo(() => ({
    tick() {
      if (muted) return;
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = context ?? new AudioContext();
      if (!context) setContext(ctx);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = 660;
      gain.gain.setValueAtTime(0.025, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    }
  }), [context, muted]);
}
