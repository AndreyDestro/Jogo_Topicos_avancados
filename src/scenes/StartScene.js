import Phaser from 'phaser';

export default class StartScene extends Phaser.Scene {
  constructor(config) {
    super({ key: 'StartScene' });
    this.config = config;
    this.music = null;
    this.menuLocked = false;
  }

  create() {
    // Dimensões de trabalho baseadas na configuração compartilhada
    const width = this.config?.width ?? this.scale.width;
    const height = this.config?.height ?? this.scale.height;

    // Sequência de montagem da tela inicial
    this.renderBackground(width, height);
    this.renderTitle(width, height);
    this.renderMenu(width, height);

    // Tenta iniciar a música imediatamente na tela inicial; caso o navegador bloqueie
    // a reprodução automática, escutamos o evento de desbloqueio para tocar depois
    this.ensureMusic();
    this.sound.once(Phaser.Sound.Events.UNLOCKED, () => this.ensureMusic());
  }

  renderBackground(width, height) {
    // Usa a arte específica da tela inicial como pano de fundo
    const bg = this.add.image(width * 0.5, height * 0.5, 'telainicial');
    bg.setDisplaySize(width, height);

    // Sobreposição translúcida para realçar o conteúdo textual
    this.add.rectangle(width * 0.5, height * 0.5, width, height, 0x000000, 0.42);
  }

  renderTitle(width, height) {
    // Subtítulo com instruções breves
    this.add.text(width * 0.5, height * 0.5 - 110, 'Pressione uma opção', {
      fontFamily: 'Verdana',
      fontSize: '22px',
      color: '#d6ecff'
    }).setOrigin(0.5);
  }

  renderMenu(width, height) {
    // Base vertical de posicionamento das opções do menu
    const startY = height * 0.5 + 10;

    this.createMenuOption('Começar', startY, () => this.startGame());
    this.createMenuOption('Sair', startY + 70, () => this.exitGame());
  }

  createMenuOption(label, y, handler) {
    // Cria itens interativos alinhados ao centro da tela
    const width = this.config?.width ?? this.scale.width;
    const option = this.add.text(width * 0.5, y, label, {
      fontFamily: 'Verdana',
      fontSize: '36px',
      fontStyle: '700',
      color: '#ffffff'
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    // Feedback visual ao navegar com o mouse
    option.on('pointerover', () => option.setStyle({ color: '#4ac7ff' }));
    option.on('pointerout', () => option.setStyle({ color: '#ffffff' }));
    // Ação selecionada ao clicar
    option.on('pointerdown', () => {
      if (this.menuLocked) return;
      handler();
    });
  }

  startGame() {
    // Evita múltiplas escolhas enquanto a transição ocorre
    this.menuLocked = true;
    this.cameras.main.fadeOut(350, 0, 0, 0);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      // Troca para a cena principal após o fade
      this.scene.start('GameScene');
    });
  }

  exitGame() {
    // Bloqueia interação e silencia o áudio antes de mostrar a mensagem
    this.menuLocked = true;
    this.sound.stopAll();

    const width = this.config?.width ?? this.scale.width;
    const height = this.config?.height ?? this.scale.height;

    // Overlay escuro e mensagens de despedida
    const overlay = this.add.rectangle(width * 0.5, height * 0.5, width, height, 0x000000, 0.72);
    overlay.setDepth(10);

    this.add.text(width * 0.5, height * 0.5 - 20, 'Obrigado por jogar!', {
      fontFamily: 'Verdana',
      fontSize: '40px',
      fontStyle: '700',
      color: '#ffffff'
    }).setOrigin(0.5).setDepth(11);

    this.add.text(width * 0.5, height * 0.5 + 40, 'Para sair, feche a aba do navegador ou pressione Alt + F4.', {
      fontFamily: 'Verdana',
      fontSize: '20px',
      align: 'center',
      color: '#d6ecff',
      wordWrap: { width: width * 0.65 }
    }).setOrigin(0.5).setDepth(11);
  }

  ensureMusic() {
    // Reutiliza a música se já estiver carregada, evitando duplicatas
    this.music = this.sound.get('bgm') ?? this.sound.add('bgm', {
      loop: true,
      volume: 0.35
    });

    // Garante reprodução em loop enquanto a cena estiver ativa
    if (!this.music.isPlaying) {
      this.music.play();
    }
  }
}
