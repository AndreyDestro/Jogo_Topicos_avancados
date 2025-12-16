//main arquivo pricipal do jogo

import Phaser from "phaser"; // Motor base utilizado pelo projeto

// Importa as cenas do jogo para compor o fluxo completo
import PreloadScene from "./scenes/PreloadScene.js";
import StartScene from "./scenes/StartScene.js";
import GameScene from "./scenes/GameScene.js";

// Configurações globais
// Dimensões base da tela compartilhadas entre as cenas
const WIDTH = 1000;
const HEIGHT = 700;

// Dados reutilizados por todas as cenas (largura, altura, modo debug)
const SHARED_CONFIG = {
  width: WIDTH,
  height: HEIGHT,
  debug: false,
};

// Ordem de execução das cenas (carregamento -> menu -> gameplay)
const Scenes = [
  PreloadScene,
  StartScene,
  GameScene
]

// Cria instâncias das cenas com a configuração compartilhada
const createScene = (Scene) => new Scene(SHARED_CONFIG);

// Inicializa todas as cenas do jogo
const initScenes = () => Scenes.map(createScene);


// Configuração geral do Phaser.Game
const config = {
  type: Phaser.AUTO,
  ...SHARED_CONFIG,
  backgroundColor: '#0080ff',
  parent: 'game-container',
  pixelArt: false,
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 300 },
      debug: SHARED_CONFIG['debug'],
    },
  },
scale : {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
},
  scene: initScenes(),

};

// Inicializa a instancia principal do jogo com a configuração definida
new Phaser.Game(config);


