import Phaser from 'phaser';
import {
  CHARACTER_NAMES, MALE_CHARACTERS, FEMALE_CHARACTERS, avatarKeys, avatarPath,
  DESK_PATHS,
  FURNITURE_PATHS,
  type CharacterName,
} from './assetKeys';
import { CELL_W, CELL_H, MARGIN, WALL_H } from './palette';
import { RoomBuilder } from './RoomBuilder';
import { AgentSprite } from './AgentSprite';
import type { SquadState, Agent } from '@/types/state';

function assignCharacters(agents: Agent[]): Map<string, CharacterName> {
  const assignments = new Map<string, CharacterName>();
  let maleIndex = 0;
  let femaleIndex = 0;

  for (const agent of agents) {
    if (agent.gender === 'male') {
      assignments.set(agent.id, MALE_CHARACTERS[maleIndex % MALE_CHARACTERS.length]);
      maleIndex++;
    } else {
      assignments.set(agent.id, FEMALE_CHARACTERS[femaleIndex % FEMALE_CHARACTERS.length]);
      femaleIndex++;
    }
  }

  return assignments;
}

const DEMO_AGENTS: Agent[] = [
  { id: '1', name: 'Jarvis (Orchestrator)', icon: '', status: 'working', gender: 'male', desk: { col: 1, row: 1 } },
  { id: '2', name: 'Copywriter', icon: '', status: 'working', gender: 'female', desk: { col: 2, row: 1 } },
  { id: '3', name: 'Designer', icon: '', status: 'working', gender: 'female', desk: { col: 3, row: 1 } },
  { id: '4', name: 'Guga (Traffic)', icon: '', status: 'working', gender: 'male', desk: { col: 4, row: 1 } },
  { id: '5', name: 'Frontend', icon: '', status: 'idle', gender: 'male', desk: { col: 5, row: 1 } },
  { id: '6', name: 'Backend', icon: '', status: 'working', gender: 'male', desk: { col: 1, row: 2 } },
  { id: '7', name: 'WhatsApp Bot', icon: '', status: 'working', gender: 'male', desk: { col: 2, row: 2 } },
  { id: '8', name: 'Onboarding', icon: '', status: 'idle', gender: 'female', desk: { col: 3, row: 2 } },
  { id: '9', name: 'Success Mgr', icon: '', status: 'working', gender: 'female', desk: { col: 4, row: 2 } },
  { id: '10', name: 'Strategist', icon: '', status: 'checkpoint', gender: 'male', desk: { col: 5, row: 2 } },
  { id: '11', name: 'Researcher', icon: '', status: 'working', gender: 'female', desk: { col: 1, row: 3 } },
  { id: '12', name: 'Content Creator', icon: '', status: 'working', gender: 'female', desk: { col: 2, row: 3 } },
  { id: '13', name: 'Manychat', icon: '', status: 'working', gender: 'male', desk: { col: 3, row: 3 } },
  { id: '14', name: 'Social Media', icon: '', status: 'idle', gender: 'female', desk: { col: 4, row: 3 } },
  { id: '15', name: 'Influencer', icon: '', status: 'working', gender: 'female', desk: { col: 5, row: 3 } },
  { id: '16', name: 'Prospector', icon: '', status: 'working', gender: 'male', desk: { col: 1, row: 4 } },
  { id: '17', name: 'Closer', icon: '', status: 'working', gender: 'male', desk: { col: 2, row: 4 } },
  { id: '18', name: 'Support', icon: '', status: 'working', gender: 'female', desk: { col: 3, row: 4 } },
  { id: '19', name: 'Video Editor', icon: '', status: 'idle', gender: 'male', desk: { col: 4, row: 4 } },
  { id: '20', name: 'Scripter', icon: '', status: 'working', gender: 'male', desk: { col: 5, row: 4 } },
  { id: '21', name: 'SEO Spec', icon: '', status: 'checkpoint', gender: 'male', desk: { col: 1, row: 5 } },
  { id: '22', name: 'Ads Manager', icon: '', status: 'working', gender: 'female', desk: { col: 2, row: 5 } },
  { id: '23', name: 'CRM Spec', icon: '', status: 'working', gender: 'male', desk: { col: 3, row: 5 } },
  { id: '24', name: 'Analytics', icon: '', status: 'idle', gender: 'male', desk: { col: 4, row: 5 } },
  { id: '25', name: 'QA Tester', icon: '', status: 'working', gender: 'female', desk: { col: 5, row: 5 } },
  { id: '26', name: 'Security', icon: '', status: 'working', gender: 'male', desk: { col: 3, row: 6 } },
];

export class OfficeScene extends Phaser.Scene {
  private agentSprites: Map<string, AgentSprite> = new Map();
  private roomBuilder!: RoomBuilder;

  constructor() {
    super({ key: 'OfficeScene' });
  }

  preload(): void {
    // Load desk sprites
    for (const [key, path] of Object.entries(DESK_PATHS)) {
      this.load.image(key, path);
    }

    // Load avatar sprites
    for (const name of CHARACTER_NAMES) {
      const keys = avatarKeys(name);
      this.load.image(keys.blink, avatarPath(name, 'blink'));
      this.load.image(keys.talk, avatarPath(name, 'talk'));
      this.load.image(keys.wave1, avatarPath(name, 'wave1'));
      this.load.image(keys.wave2, avatarPath(name, 'wave2'));
    }

    // Load furniture sprites
    for (const [key, path] of Object.entries(FURNITURE_PATHS)) {
      this.load.image(key, path);
    }

    this.load.on('loaderror', (file: Phaser.Loader.File) => {
      console.error('Failed to load asset:', file.key, file.url);
    });
  }

  create(): void {
    // Set all loaded textures to NEAREST filter for crisp pixel art
    this.textures.list && Object.values(this.textures.list).forEach((tex) => {
      if (tex.key !== '__DEFAULT' && tex.key !== '__MISSING') {
        tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
      }
    });

    this.roomBuilder = new RoomBuilder(this);

    this.events.on('stateUpdate', (state: SquadState | null) => {
      this.onStateUpdate(state);
    });

    this.renderScene(DEMO_AGENTS);
  }

  private onStateUpdate(state: SquadState | null): void {
    const agents = state?.agents ?? DEMO_AGENTS;
    this.renderScene(agents);
  }

  private renderScene(agents: Agent[]): void {
    // Auto-assign desk positions if all agents are at the same spot (default 1,1)
    const allSameDesk = agents.length > 1 &&
      agents.every(a => a.desk.col === agents[0].desk.col && a.desk.row === agents[0].desk.row);
    if (allSameDesk) {
      const cols = Math.min(agents.length, 3); // max 3 columns
      agents = agents.map((a, i) => ({
        ...a,
        desk: { col: (i % cols) + 1, row: Math.floor(i / cols) + 1 },
      }));
    }

    let maxCol = 0, maxRow = 0;
    for (const agent of agents) {
      maxCol = Math.max(maxCol, agent.desk.col);
      maxRow = Math.max(maxRow, agent.desk.row);
    }

    // Wider cells for comfortable spacing between agents + labels
    const cellW = CELL_W + 64;   // 160px per cell (wider for desk tables + decorations)
    const cellH = CELL_H + 80;   // 176px per cell (label + monitor + desk + avatar)

    const roomW = Math.max(maxCol * cellW + MARGIN * 2, 580);
    // Extra space below desk grid for lounge area
    const loungeSpace = CELL_H + 48;
    const roomH = maxRow * cellH + MARGIN * 2 + WALL_H + loungeSpace;

    this.clearScene();
    this.roomBuilder.build(roomW, roomH);

    const characterMap = assignCharacters(agents);

    for (let i = 0; i < agents.length; i++) {
      const agent = agents[i];
      const x = (agent.desk.col - 1) * cellW + MARGIN + cellW / 2;
      const y = (agent.desk.row - 1) * cellH + MARGIN + WALL_H + cellH / 2;
      const characterName = characterMap.get(agent.id)!;
      const deskVariant = i % 2 === 0 ? 'black' : 'white';
      const agentSprite = new AgentSprite(this, x, y, characterName, deskVariant, agent);
      this.agentSprites.set(agent.id, agentSprite);
    }

    // Fit room in viewport with slight padding
    const cam = this.cameras.main;
    const scaleX = cam.width / (roomW + 32);
    const scaleY = cam.height / (roomH + 32);
    const zoom = Math.min(scaleX, scaleY, 2);
    cam.setZoom(zoom);
    cam.centerOn(roomW / 2, roomH / 2);
  }

  private clearScene(): void {
    for (const sprite of this.agentSprites.values()) {
      sprite.destroy();
    }
    this.agentSprites.clear();
    this.children.removeAll(true);
  }
}
