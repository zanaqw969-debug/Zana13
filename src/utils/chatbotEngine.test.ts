import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateSafeMath, generateLocalReply } from './chatbotEngine';

test('generateLocalReply responds in Kurdish for Kurdish AI course query', () => {
  const reply = generateLocalReply('کۆرسی AI چۆن دەست پێبکەم؟', 'auto');
  assert.equal(reply.lang, 'ku');
  assert.equal(reply.topic, 'aiCourse');
  assert.match(reply.text, /t\.me\/AI_with_Zana/);
});

test('generateLocalReply responds in Arabic for Arabic rebound hammer query', () => {
  const reply = generateLocalReply('ما هو اختبار مطرقة الارتداد؟', 'auto');
  assert.equal(reply.lang, 'ar');
  assert.equal(reply.topic, 'reboundHammer');
  assert.match(reply.text, /90°/);
});

test('generateLocalReply responds in English for English retaining wall query', () => {
  const reply = generateLocalReply('Tell me about Retaining Wall checks', 'auto');
  assert.equal(reply.lang, 'en');
  assert.equal(reply.topic, 'retainingWall');
  assert.match(reply.text, /Overturning/);
  assert.match(reply.text, /Weep Holes/);
});

test('evaluateSafeMath evaluates arithmetic safely without eval', () => {
  assert.equal(evaluateSafeMath('25 * 4'), '100');
  assert.equal(evaluateSafeMath('(10 + 5) * 2'), '30');
  assert.equal(evaluateSafeMath('10 / 4'), '2.5');
  assert.equal(evaluateSafeMath('10 / 0'), null);
  assert.equal(evaluateSafeMath('alert(1)'), null);
});

test('generateLocalReply converts engineering units accurately', () => {
  const mToFt = generateLocalReply('10 m to ft', 'en');
  assert.equal(mToFt.topic, 'unitConvert');
  assert.match(mToFt.text, /32\.808 FT/);

  const mpaToPsi = generateLocalReply('25 MPa to psi', 'en');
  assert.equal(mpaToPsi.topic, 'unitConvert');
  assert.match(mpaToPsi.text, /3625\.943 PSI/);
});

test('generateLocalReply calculates theoretical rebar weight using d^2/162', () => {
  const reply = generateLocalReply('weight 16mm rebar', 'en');
  assert.equal(reply.topic, 'rebarWeight');
  assert.match(reply.text, /1\.580 kg\/m/);
});

test('generateLocalReply handles concrete mix, foundations, and software topics', () => {
  assert.equal(generateLocalReply('what is concrete mix 1:2:4?', 'en').topic, 'concreteMix');
  assert.equal(generateLocalReply('جۆرەکانی بناغە چیە؟', 'ku').topic, 'foundations');
  assert.equal(generateLocalReply('ETABS and AutoCAD', 'en').topic, 'software');
});

test('generateLocalReply marks unknown general questions as fallback', () => {
  assert.equal(generateLocalReply('Who painted the Mona Lisa?', 'en').topic, 'fallback');
  assert.equal(generateLocalReply('دەربارەی هەولێر', 'ku').topic, 'fallback');
  assert.equal(generateLocalReply('about Isaac Newton', 'en').topic, 'fallback');
  assert.equal(generateLocalReply('دەربارەی ئەندازیار زانا', 'ku').topic, 'about');
  assert.equal(generateLocalReply('سڵاو', 'ku').topic, 'greeting');
  assert.equal(generateLocalReply('مرحبا', 'ar').topic, 'greeting');
});

test('generateLocalReply estimates concrete volume and mix quantities', () => {
  const reply = generateLocalReply('concrete 4x5x0.2', 'en');
  assert.equal(reply.topic, 'concreteVolume');
  assert.match(reply.text, /4\.00 m³/);
  assert.match(reply.text, /6\.16 m³/);
});

test('generateLocalReply supports email template and Badini Kurdish phrases', () => {
  assert.equal(generateLocalReply('write an email', 'en').topic, 'emailTemplate');
  assert.equal(generateLocalReply('چاوانی', 'ku').topic, 'howAreYou');
  assert.equal(generateLocalReply('سپاس', 'ku').topic, 'thanks');
  assert.equal(generateLocalReply('10 m2 to sqft', 'en').topic, 'unitConvert');
});
