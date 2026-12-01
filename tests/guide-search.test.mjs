import test from 'node:test';
import assert from 'node:assert/strict';
import {matchesGuide, normalizeGuideText} from '../src/lib/guide-search.mjs';

test('guide search handles Korean terms, spaces and case without regex interpretation', () => {
  assert.ok(matchesGuide('정수기 렌탈과 구매 필터 비용', '정수기 필터'));
  assert.ok(matchesGuide('정수기 렌탈과 구매 필터 비용', ' 필터, 정수기 '));
  assert.ok(matchesGuide('LG 정수기 관리비', 'lg 관리비'));
  assert.ok(matchesGuide('보일러 외출 모드', '외출모드'));
  assert.ok(matchesGuide('이사준비', ''));
  assert.ok(!matchesGuide('정수기 필터', '정수기 이사'));
  assert.ok(!matchesGuide('정수기 필터', '.*'));
  assert.equal(normalizeGuideText('ＬＧ  정수기'), 'lg정수기');
});
