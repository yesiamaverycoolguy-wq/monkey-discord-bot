import test from 'node:test';
import assert from 'node:assert/strict';
import {
  monkeys,
  getRandomMonkey,
  getWikiUrl,
  buildMonkeyEmbed,
} from '../src/monkeys.js';
import * as showmonkeyCommand from '../src/commands/showmonkey.js';

test('monkeys list contains exactly 100 unique monkeys', () => {
  assert.equal(monkeys.length, 100);

  const ids = new Set(monkeys.map((m) => m.id));
  const names = new Set(monkeys.map((m) => m.name));
  assert.equal(ids.size, 100);
  assert.equal(names.size, 100);

  for (let i = 0; i < monkeys.length; i += 1) {
    const m = monkeys[i];
    assert.equal(m.id, i + 1);
    assert.ok(m.name && m.name.length > 0);
    assert.ok(m.scientificName && m.scientificName.length > 0);
    assert.ok(m.region && m.region.length > 0);
    assert.ok(m.fact && m.fact.length > 0);
    assert.ok(m.wikiTitle && m.wikiTitle.length > 0);
  }
});

test('getRandomMonkey selects valid monkeys from the list', () => {
  const first = getRandomMonkey(() => 0);
  assert.equal(first.id, 1);

  const last = getRandomMonkey(() => 0.9999);
  assert.equal(last.id, 100);
});

test('buildMonkeyEmbed returns a valid Discord embed payload', () => {
  const monkey = monkeys[0];
  const imageUrl = 'https://example.com/monkey.jpg';
  const embed = buildMonkeyEmbed(monkey, imageUrl).toJSON();

  assert.equal(embed.title, `🐒 ${monkey.name}`);
  assert.equal(embed.url, getWikiUrl(monkey));
  assert.equal(embed.description, monkey.fact);
  assert.equal(embed.image.url, imageUrl);
  assert.equal(embed.footer.text, 'Monkey #1 of 100');
});

test('/showmonkey slash command is properly defined', () => {
  const json = showmonkeyCommand.data.toJSON();
  assert.equal(json.name, 'showmonkey');
  assert.ok(json.description.length > 0);
});
