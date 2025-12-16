import { parseJson } from './main';

export function runTests(): void {
  const testCases = [
    '{"name": "John", "age": 30}',
    '[1, 2, 3, "hello", true, null]',
    '{"nested": {"key": "value"}, "array": [1, 2, 3]}',
    '{"escaped": "Hello\\nWorld"}',
    '{"number": 123.456}',
    '{"negative": -42}',
    '{"exponent": 1e10}'
  ];

  console.log('JSONパーサーのテスト:');
  testCases.forEach((testCase, index) => {
    try {
      const result = parseJson(testCase);
      console.log(`\nテスト ${index + 1}:`);
      console.log(`入力: ${testCase}`);
      console.log(`結果:`, JSON.stringify(result, null, 2));
    } catch (error) {
      console.error(`テスト ${index + 1} でエラー:`, error);
    }
  });
}

runTests();
