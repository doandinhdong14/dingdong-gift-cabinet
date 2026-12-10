import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import { Card12 } from '../src/gift-library/objects/card-12/Card12';
import { Card12ParameterPanel } from '../src/gift-library/objects/card-12/Card12ParameterPanel';
import { card12Manifest } from '../src/gift-library/objects/card-12/manifest';
import { card12DefaultConfig, card12Presets } from '../src/gift-library/objects/card-12/presets';
import { validateAssetConfig } from '../src/utils/configValidation';
import { generateJsxSnippet, generateAiInstructions } from '../src/utils/codeGeneration';
import { AssetConfig } from '../src/gift-library/types';

describe('Card 12 (Dark Galaxy & Light Cute Modes, Recipient Name Heart & Mini Charms) Tests', () => {
  it('should display recipient name uniformly on Card 11 heart, galaxy band, sparse charms, and decorated footer', () => {
    const { container } = render(React.createElement(Card12, { config: card12DefaultConfig }));
    expect(container.querySelector('.card12-mode-dark')).not.toBeNull();
    expect(container.querySelector('.card12-galaxy-band')).not.toBeNull();
    expect(container.querySelector('.card12-theme-valentine')).not.toBeNull();
    expect(container.querySelector('#ui')).not.toBeNull();

    // 100 items displaying recipient name uniformly
    const loves = container.querySelectorAll('.love');
    expect(loves.length).toBe(100);
    const words = Array.from(container.querySelectorAll('.love_word')).map((el) => el.textContent);
    expect(new Set(words).size).toBe(1);
    expect(words[0]).toBe('Minh Anh');

    // Sparse small decorative charms (6 perimeter items)
    expect(container.querySelectorAll('.card12-charm').length).toBe(6);

    // Decorated "Thanks for watching" sits below heart without box
    const stage = container.querySelector('.card12-3d-stage');
    const footer = container.querySelector('.card12-ending-footer') as HTMLElement | null;
    expect(footer).not.toBeNull();
    expect(stage?.contains(footer)).toBe(false);
    expect(footer?.querySelector('.card12-ending-title')?.textContent).toBe('Thanks for watching');
    expect(footer?.querySelector('.card12-ornament-top')).not.toBeNull();
    expect(footer?.querySelectorAll('.card12-title-spark').length).toBe(2);
    expect(footer?.querySelector('.card12-swash-svg')).not.toBeNull();
  });

  it('should render both dark (galaxy) and light (cute) background modes across all 4 themes', () => {
    const themes = ['christmas', 'birthday', 'valentine', 'flirt'] as const;
    const modes = ['dark', 'light'] as const;

    modes.forEach((mode) => {
      themes.forEach((theme) => {
        const cfg: AssetConfig = {
          ...card12DefaultConfig,
          card12: {
            ...card12DefaultConfig.card12!,
            occasionTheme: theme,
            backgroundMode: mode,
          },
        };
        const { container } = render(React.createElement(Card12, { config: cfg }));
        expect(container.querySelector(`.card12-mode-${mode}`)).not.toBeNull();
        expect(container.querySelector(`.card12-theme-${theme}`)).not.toBeNull();
        expect(container.querySelectorAll('.card12-charm').length).toBe(6);

        if (mode === 'dark') {
          expect(container.querySelector('.card12-galaxy-band')).not.toBeNull();
        } else {
          expect(container.querySelector('.card12-galaxy-band')).toBeNull();
        }
      });
    });
  });

  it('should have a compliant and approved manifest', () => {
    expect(card12Manifest.id).toBe('card-12');
    expect(card12Manifest.name).toBe('Card 12');
    expect(card12Manifest.status).toBe('approved');
    expect(card12Manifest.kind).toBe('3d');
    expect(card12Manifest.category).toBe('Trang trí');
  });

  it('should validate default config and all 5 built-in presets (dark galaxy + light cute)', () => {
    const defaultValidation = validateAssetConfig(card12DefaultConfig);
    expect(defaultValidation.valid).toBe(true);
    expect(defaultValidation.errors).toHaveLength(0);

    expect(card12Presets).toHaveLength(5);
    const themes = card12Presets.map((p) => p.config.card12?.occasionTheme);
    expect(themes).toEqual(expect.arrayContaining(['valentine', 'christmas', 'birthday', 'flirt']));
    expect(card12Presets.some((p) => p.config.card12?.backgroundMode === 'light')).toBe(true);

    card12Presets.forEach((preset) => {
      expect(preset.assetId).toBe('card-12');
      expect(preset.config.card12?.phrases).toEqual(['Minh Anh']);
      const result = validateAssetConfig(preset.config);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    // Reject invalid backgroundMode
    const invalidCfg = {
      ...card12DefaultConfig,
      card12: {
        ...card12DefaultConfig.card12!,
        backgroundMode: 'invalid-mode',
      },
    };
    const invalidValidation = validateAssetConfig(invalidCfg);
    expect(invalidValidation.valid).toBe(false);
  });

  it('should switch between Dark Galaxy and Light Cute modes and preserve recipient name in parameter panel', () => {
    let updated: AssetConfig = {
      ...card12DefaultConfig,
      card12: {
        ...card12DefaultConfig.card12!,
        text: 'Thảo Vy',
        phrases: ['Thảo Vy'],
      },
    };
    const { getByText, getByLabelText } = render(
      React.createElement(Card12ParameterPanel, {
        config: updated,
        onChange: (next) => {
          updated = next;
        },
      })
    );

    fireEvent.click(getByText(/Sáng · Cute Pastel/));
    expect(updated.card12?.backgroundMode).toBe('light');
    expect(updated.card12?.text).toBe('Thảo Vy');

    fireEvent.click(getByText(/Giáng Sinh/));
    expect(updated.card12?.occasionTheme).toBe('christmas');
    expect(updated.card12?.text).toBe('Thảo Vy');

    const nameInput = getByLabelText(/Tên người nhận/) as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: 'Bảo Ngọc' } });
    expect(updated.card12?.text).toBe('Bảo Ngọc');
    expect(updated.card12?.phrases).toEqual(['Bảo Ngọc']);
  });

  it('should generate JSX snippet and AI instructions for card-12', () => {
    const jsx = generateJsxSnippet(card12Manifest, card12DefaultConfig);
    expect(jsx).toContain("import { Card12 } from './gift-library/objects/card-12'");
    expect(jsx).toContain('<Card12 config={assetConfig} />');

    const ai = generateAiInstructions(card12Manifest, card12DefaultConfig);
    expect(ai).toContain('Card 12');
    expect(ai).toContain('Thanks for watching');
  });
});
