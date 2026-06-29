import type {
  Reporter,
  FullConfig,
  FullResult,
  Suite,
  TestCase,
  TestResult,
} from '@playwright/test/reporter';

const noUtf8 =
  process.platform === 'win32' &&
  process.env.TERM_PROGRAM !== 'vscode' &&
  !process.env.WT_SESSION;
const PASS = noUtf8 ? 'ok' : '✓';
const FAIL = noUtf8 ? 'x' : '✘';

const useColor =
  (!!process.stdout.isTTY || !!process.env.FORCE_COLOR) && !process.env.NO_COLOR;
const paint = (open: number, close: number) => (s: string) =>
  useColor ? `\x1b[${open}m${s}\x1b[${close}m` : s;
const green = paint(32, 39);
const red = paint(31, 39);
const yellow = paint(33, 39);
const cyan = paint(36, 39);
const dim = paint(2, 22);

// Как встроенный list-репортёр, но в строке теста только «Раздел › Название»
// (без пути к файлу). Итоговая сводка — стандартная, на английском.
class CleanListReporter implements Reporter {
  private suite!: Suite;
  private multiProject = false;
  private index = 0;

  onBegin(config: FullConfig, suite: Suite): void {
    this.suite = suite;
    this.multiProject = config.projects.length > 1;
    console.log(`\n  Running ${suite.allTests().length} tests using ${config.workers} workers\n`);
  }

  private label(test: TestCase): string {
    const path = test.titlePath();
    const fileIdx = path.findIndex((p) => p.endsWith('.spec.ts'));
    const tail = (fileIdx >= 0 ? path.slice(fileIdx + 1) : path.filter(Boolean)).join(' › ');
    const project = this.multiProject ? `[${path[1]}] ` : '';
    return `${project}${tail}`;
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    const n = dim(String(++this.index));
    const duration = dim(` (${(result.duration / 1000).toFixed(1)}s)`);
    const retry = result.retry > 0 ? yellow(` (retry #${result.retry})`) : '';

    let mark: string;
    let title: string;
    if (result.status === 'skipped') {
      mark = green('-');
      title = cyan(this.label(test));
    } else if (result.status === 'passed') {
      mark = green(PASS);
      title = this.label(test);
    } else {
      mark = red(FAIL);
      title = red(this.label(test));
    }

    console.log(`  ${mark} ${n}  ${title}${retry}${duration}`);
  }

  onEnd(result: FullResult): void {
    const all = this.suite.allTests();
    const failed = all.filter((t) => t.outcome() === 'unexpected');
    const flaky = all.filter((t) => t.outcome() === 'flaky');
    const passed = all.filter((t) => t.outcome() === 'expected').length;
    const skipped = all.filter((t) => t.outcome() === 'skipped').length;

    console.log('');
    if (failed.length) {
      console.log(red(`  ${failed.length} failed`));
      failed.forEach((t) => console.log(red(`    ${this.label(t)}`)));
    }
    if (flaky.length) {
      console.log(yellow(`  ${flaky.length} flaky`));
      flaky.forEach((t) => console.log(yellow(`    ${this.label(t)}`)));
    }
    if (skipped) console.log(yellow(`  ${skipped} skipped`));
    console.log(green(`  ${passed} passed`) + dim(` (${(result.duration / 1000).toFixed(1)}s)`));
    console.log('');
  }
}

export default CleanListReporter;
