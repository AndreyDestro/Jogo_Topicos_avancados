import Phaser from 'phaser';

// Classe que representa a cena principal do jogo
export default class GameScene extends Phaser.Scene {
  constructor(config) {
    super({ key: 'GameScene' });
    this.config = config;

    // Referências para os controles de entrada (teclado)
    this.cursors = null;
    this.keys = null;
    this.music = null;

    // Configurações de movimento do jogador
    this.moveSpeed = 380;        // Velocidade máxima alvo (pixels/segundo)
    this.accel = 1400;               // Aceleração (pixels/segundo²)
    this.drag = 1600;                // Força de arrasto para parar o jogador
  }

  // Inicializa dados da cena antes da criação dos elementos
  init() {
    // Pode ser usado para receber dados de outras cenas
  }

  // Cria os elementos visuais e lógicos da cena
  create() {
    // Cria o fundo do jogo
    this.createBackground();

    // Cria o jogador com suas animações e física
    this.createPlayer();

    // Configura os controles (Setas e WASD)
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D
    });

    // Define os limites do mundo físico e da câmera para não sair do cenário
    this.physics.world.setBounds(0, 0, this.config.width, this.config.height);
    this.cameras.main.setBounds(0, 0, this.config.width, this.config.height);

    // Faz a câmera seguir o jogador suavemente
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
// Cena principal onde ocorre a gameplay
    this.cameras.main.setLerp(0.12, 0.12);

    // Interface de Pontuação (Score)
    const centerX = this.config.width * 0.5;
    const scoreBg = this.add.graphics();
    scoreBg.fillStyle(0x0b1f3d, 0.7);
    scoreBg.fillRoundedRect(centerX - 170, 24, 340, 70, 25);
    scoreBg.lineStyle(3, 0x4ac7ff, 0.85);
    scoreBg.strokeRoundedRect(centerX - 170, 24, 340, 70, 25);
    scoreBg.setScrollFactor(0);

    this.score = 0;
    this.scoreText = this.add.text(centerX, 59, '', {
      fontSize: '38px',
      fill: '#ffffff',
      fontFamily: 'Verdana',
      fontStyle: '700'
    });
    this.scoreText.setOrigin(0.5);
    this.scoreText.setShadow(0, 3, '#000000', 6, true, true);
    this.scoreText.setScrollFactor(0);
    this.updateScoreDisplay();

    // Trilha sonora ambiente
    this.createOrResumeMusic();

    // Grupo de itens colecionáveis
    this.items = this.physics.add.group();

    // Detecta sobreposição (colisão) entre o jogador e os itens
    this.physics.add.overlap(this.player, this.items, this.collectItem, null, this);

    // Evento de tempo para criar itens periodicamente (a cada 1 segundo)
    this.time.addEvent({
      delay: 1000,
      callback: this.spawnItem,
      callbackScope: this,
      loop: true
    });
  }

  // Função para criar um item em posição aleatória
  spawnItem() {
    const x = Phaser.Math.Between(0, this.config.width); // Posição X aleatória
    const itemNum = Phaser.Math.Between(1, 18); // Escolhe uma imagem aleatória (item1 a item18)

    const item = this.items.create(x, 0, `item${itemNum}`);
    item.setBounce(0.5); // Faz o item quicar um pouco
    item.setCollideWorldBounds(true); // Impede que o item saia da tela
    item.setVelocity(Phaser.Math.Between(-200, 200), 20); // Velocidade inicial aleatória
  }

  // Função chamada quando o jogador coleta um item
  collectItem(player, item) {
    item.disableBody(true, true); // Remove o item da física e da tela
    this.score += 10; // Aumenta a pontuação
    this.updateScoreDisplay();
  }

  updateScoreDisplay() {
    if (!this.scoreText) return;
    const formatted = String(this.score).padStart(4, '0');
    this.scoreText.setText(`PONTOS ${formatted}`);
  }

  createOrResumeMusic() {
    const existing = this.sound.get('bgm');
    this.music = existing ?? this.sound.add('bgm', { loop: true, volume: 0.35 });

    if (!this.music.isPlaying) {
      this.music.play();
    }

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.music && this.music.isPlaying) {
        this.music.stop();
      }
    });
  }

  // Loop principal do jogo (executado a cada frame)
  update(time, delta) {
    // Lógica de animação do jogador baseada na velocidade
    if (this.player.body.velocity.x !== 0) {
      this.player.play('walk', true); // Toca animação de andar se estiver movendo
    } else {
      this.player.play('idle', true); // Toca animação de parado se estiver estático
    }

    // Processa a entrada do usuário para mover o jogador
    this.handleHorizontalMovement();
  }

  // Cria o cenário de fundo
  createBackground() {
    const bg = this.add.image(
      this.config.width * 0.5,
      this.config.height * 0.5,
      'cenario'
    );
    // Ajusta o tamanho da imagem para cobrir toda a tela
    bg.setDisplaySize(this.config.width, this.config.height);
  }

  // Cria e configura o jogador
  createPlayer() {
    const startX = this.config.width * 0.5;
    const startY = this.config.height - 235;

    // Cria o sprite com física
    this.player = this.physics.add.sprite(startX, startY, 'player');

    // Propriedades físicas
    this.player.setCollideWorldBounds(true); // Não sai da tela
    this.player.setMaxVelocity(this.moveSpeed, 1000); // Limita a velocidade máxima
    this.player.body.setDragX(this.drag); // Aplica arrasto (inércia)
    this.player.body.allowGravity = false; // Sem gravidade (movimento estilo RPG top-down ou plataforma fixa)
    this.player.setImmovable(true);

    // Criação das animações
    // Animação de andar
    this.anims.create({
      key: 'walk',
      frames: this.anims.generateFrameNumbers('player', { start: 0, end: 3 }),
      frameRate: 8,
      repeat: -1
    });

    // Animação de parado
    this.anims.create({
      key: 'idle',
      frames: this.anims.generateFrameNumbers('player', { start: 0, end: 0 }),
      frameRate: 8,
      repeat: -1
    });
  }

  // Lógica de movimento horizontal suave
  handleHorizontalMovement() {
    if (!this.player || !this.player.body) return;

    // Lê o estado das teclas (Setas ou A/D)
    const isLeft = (this.cursors.left?.isDown || this.keys.left?.isDown) ? -1 : 0;
    const isRight = (this.cursors.right?.isDown || this.keys.right?.isDown) ? 1 : 0;
    const dir = isLeft + isRight; // Resulta em -1 (esquerda), 0 (parado) ou 1 (direita)

    if (dir !== 0) {
      // Acelera na direção desejada
      this.player.setAccelerationX(dir * this.accel);
      this.player.setDragX(0); // Remove arrasto para facilitar o movimento

      // Vira o sprite horizontalmente se estiver indo para a esquerda
      this.player.setFlipX(dir < 0);
    } else {
      // Se nenhuma tecla for pressionada, desacelera suavemente
      this.player.setAccelerationX(0);
      this.player.setDragX(this.drag);
    }

    // Garante que a velocidade não ultrapasse o limite definido
    const vx = Phaser.Math.Clamp(this.player.body.velocity.x, -this.moveSpeed, this.moveSpeed);
    this.player.setVelocityX(vx);
  }
}
