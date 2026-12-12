import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const workflow = readFileSync(".github/workflows/ci.yml", "utf8");
const dependabot = readFileSync(".github/dependabot.yml", "utf8");
const packageJson = JSON.parse(readFileSync("package.json", "utf8")) as {
  scripts: Record<string, string>;
};

describe("release workflow", () => {
  it("keeps CI verification separate from npm publishing", () => {
    expect(workflow).toContain("verify:");
    expect(workflow).toContain("bun run lint");
    expect(workflow).toContain("bun run test");
    expect(workflow).toContain("bun run build");
    expect(workflow).not.toContain("npm publish");
    expect(workflow).not.toContain("NPM_TOKEN");
  });

  it("avoids redundant and unnecessary workflow runs", () => {
    expect(workflow).toContain("cancel-in-progress: true");
    expect(workflow).toContain('paths-ignore:');
    expect(workflow).toContain('bun install --frozen-lockfile');
    expect(workflow).toMatch(/uses: actions\/cache@v\d+/);
    expect(workflow).toContain('path: ~/.bun/install/cache');
  });

  it("exposes an explicit npm publish script guarded by prepack checks", () => {
    expect(packageJson.scripts.prepack).toBe("bun run clean && bun run lint && bun run test && bun run build");
    expect(packageJson.scripts["publish:npm"]).toBe("npm publish --access public");
  });
});

describe("Dependabot configuration", () => {
  it("groups monthly version updates and assigns version and security PRs", () => {
    expect(dependabot).toContain("version: 2");
    expect(dependabot).toContain('package-ecosystem: "bun"');
    expect(dependabot).toContain('package-ecosystem: "github-actions"');
    expect(dependabot).toContain("multi-ecosystem-groups:");
    expect(dependabot).toContain("all-dependencies:");
    expect(dependabot).toMatch(/multi-ecosystem-groups:\s+all-dependencies:\s+open-pull-requests-limit: 1/);
    expect(dependabot.match(/open-pull-requests-limit:/g)).toHaveLength(1);
    expect(dependabot.match(/interval: daily/g)).toHaveLength(1);
    expect(dependabot).toContain('time: "00:00"');
    expect(dependabot).not.toContain("timezone:");
    expect(dependabot.match(/multi-ecosystem-group: all-dependencies/g)).toHaveLength(2);
    expect(dependabot.match(/applies-to: security-updates/g)).toHaveLength(2);
    expect(dependabot.match(/marcel-breuer/g)).toHaveLength(3);
  });
});
