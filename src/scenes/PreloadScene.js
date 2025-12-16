// Importa a biblioteca Phaser
import Phaser from 'phaser';

// Cena responsável por garantir que todos os recursos estejam prontos
export default class PreloadScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PreloadScene' });
    }

    // Carrega os assets utilizados pelo jogo
    preload() {
        // Mostra uma interface simples de carregamento
        this.displayProgressBar();

        // Plano de fundo da gameplay
        this.load.image('cenario', 'assets/images/background.png');
        // Arte dedicada à tela inicial
        this.load.image('telainicial', 'assets/images/telainicial.png');

        // Carrega trilha sonora
        this.load.audio('bgm', 'assets/audio/bgm.mp3');

        // Spritesheet da protagonista com os frames de animação
        this.load.spritesheet('player', 'assets/images/spritesheets/garota_spritesheet.png', {
            frameWidth: 248,
            frameHeight: 452
        });

        // Itens colecionáveis utilizados durante a partida
        for (let i = 1; i <= 18; i++) {
            this.load.image(`item${i}`, `assets/images/itens/item${i}.png`);
        }
    }

    // Inicializa os elementos da cena
    create() {
        // Assim que tudo estiver pronto, encaminha para a tela inicial
        this.scene.start('StartScene');
    }

    // Cria e exibe uma barra de progresso
    displayProgressBar() {
        // Tamanho da área visível para posicionar a barra
        const { width, height } = this.cameras.main;
        const progressBarBg = this.add.graphics();
        progressBarBg.fillStyle(0x222222, 0.8);
        progressBarBg.fillRect(width / 4 - 2, height / 2 - 12, width / 2 + 4, 24);

        // Elemento que será atualizado conforme o progresso
        const progressBar = this.add.graphics();
        const loadingText = this.add.text(
            width / 2,
            height / 2 - 30,
            'Loading...',
            {
                fontSize: '20px',
                fill: '#ffffff'
            }
        ).setOrigin(0.5);

        // Recalcula a largura da barra conforme o valor informado pelo loader
        this.load.on('progress', (value) => {
            progressBar.clear();
            progressBar.fillStyle(0xffffff, 1);
            progressBar.fillRect(width / 4, height / 2 - 10, (width / 2) * value, 20);
        });

        // Remove os elementos visuais após o término do carregamento
        this.load.on('complete', () => {
            progressBar.destroy();
            progressBarBg.destroy();
            loadingText.destroy();
        });
    }
}