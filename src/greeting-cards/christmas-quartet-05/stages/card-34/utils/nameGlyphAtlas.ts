import * as THREE from 'three';
import { normalizePersonName } from '../../../config';

export interface NameStripTextureInfo {
  texture: THREE.CanvasTexture;
  normalizedName: string;
  /** Width-to-height aspect ratio of the CanvasTexture tile (e.g. 4.0 for 512x128) */
  tileAspect: number;
}

/**
 * Pure heuristic fallback for estimating tile aspect ratio in non-DOM test environments.
 */
export function estimateNameTileAspect(personName: string): number {
  const len = Array.from(normalizePersonName(personName)).length;
  return len * 0.58 > 3.8 ? 8.0 : 4.0;
}

/**
 * Renders the user's typed name into a seamless, power-of-two high-DPI CanvasTexture
 * with proportional typography, full Vietnamese Unicode support, and clean word spacing.
 */
export function createNameStripTexture(personName: string): NameStripTextureInfo {
  const normalizedName = normalizePersonName(personName);
  const cellHeight = 128;

  const measureCanvas = document.createElement('canvas');
  const measureCtx = measureCanvas.getContext('2d');

  let fontSize = 84;
  let textWidth = 360;
  const fontFamily = '"Inter", "Segoe UI", "Roboto", "Helvetica Neue", Arial, sans-serif';

  if (measureCtx) {
    measureCtx.font = `700 ${fontSize}px ${fontFamily}`;
    textWidth = Math.max(40, measureCtx.measureText(normalizedName).width);
    // Keep very long names inside 1024px tile with clean breathing gap
    if (textWidth > 880) {
      fontSize = Math.max(36, Math.floor((fontSize * 880) / textWidth));
      measureCtx.font = `700 ${fontSize}px ${fontFamily}`;
      textWidth = Math.max(40, measureCtx.measureText(normalizedName).width);
    }
  }

  // Pick power-of-two tile width with comfortable word-separation gap (~18-28% of tile)
  const minTileNeeded = textWidth * 1.24;
  const canvasWidth = minTileNeeded <= 512 ? 512 : 1024;
  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth;
  canvas.height = cellHeight;

  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvasWidth, cellHeight);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${fontSize}px ${fontFamily}`;

    // Subtle luminous edge without fattening glyph interiors
    ctx.save();
    ctx.shadowColor = 'rgba(255, 255, 255, 0.45)';
    ctx.shadowBlur = 4;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(normalizedName, canvasWidth * 0.5, cellHeight * 0.53);
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.flipY = true;
  texture.needsUpdate = true;

  return {
    texture,
    normalizedName,
    tileAspect: canvasWidth / cellHeight,
  };
}
