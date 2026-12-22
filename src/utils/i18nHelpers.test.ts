import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectLanguage,
  formatChatTime,
  formatSourceDomain,
  getDirection,
  getHtmlLang,
  isSafeHttpUrl,
  resolveReplyLanguage,
} from './i18nHelpers';

test('detectLanguage identifies Central Kurdish via unique characters and keywords', () => {
  assert.equal(detectLanguage('کۆرسی AI چۆن دەست پێبکەم؟'), 'ku');
  assert.equal(detectLanguage('سڵاو ئەندازیار زانا'), 'ku');
  assert.equal(detectLanguage('دەربارەی دیواری پاڵپشت'), 'ku');
});

test('detectLanguage identifies Arabic when Arabic script has no Kurdish markers', () => {
  assert.equal(detectLanguage('مرحبا كيف ابدأ دورة الذكاء الاصطناعي؟'), 'ar');
  assert.equal(detectLanguage('ما هو اختبار مطرقة الارتداد؟'), 'ar');
});

test('detectLanguage identifies English text', () => {
  assert.equal(detectLanguage('How do I design a cantilever retaining wall?'), 'en');
  assert.equal(detectLanguage('Rebound Hammer concrete test'), 'en');
});

test('getDirection and getHtmlLang map KU/AR to RTL and EN to LTR', () => {
  assert.equal(getDirection('ku'), 'rtl');
  assert.equal(getDirection('ar'), 'rtl');
  assert.equal(getDirection('en'), 'ltr');
  assert.equal(getHtmlLang('ku'), 'ckb');
  assert.equal(getHtmlLang('ar'), 'ar');
  assert.equal(getHtmlLang('en'), 'en');
});

test('isSafeHttpUrl rejects javascript and non-http protocols', () => {
  assert.equal(isSafeHttpUrl('https://t.me/AI_with_Zana'), true);
  assert.equal(isSafeHttpUrl('http://example.com'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('not-a-url'), false);
});

test('formatSourceDomain strips www prefix cleanly', () => {
  assert.equal(formatSourceDomain('https://www.aci.org/standards'), 'aci.org');
  assert.equal(formatSourceDomain('https://uod.ac/colleges/engineering'), 'uod.ac');
});

test('resolveReplyLanguage respects manual override and auto mode', () => {
  assert.equal(resolveReplyLanguage('en', 'سڵاو'), 'en');
  assert.equal(resolveReplyLanguage('auto', 'سڵاو'), 'ku');
  assert.equal(resolveReplyLanguage('auto', 'Hello engineer'), 'en');
});

test('formatChatTime outputs zero-padded HH:MM', () => {
  assert.equal(formatChatTime(new Date(2026, 0, 1, 9, 5)), '09:05');
  assert.equal(formatChatTime(new Date(2026, 0, 1, 14, 30)), '14:30');
});
