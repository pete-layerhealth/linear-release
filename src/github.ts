import type { ResolvedRepoInfo } from "./types";

type PullRequestResponse = {
  title?: string | null;
  body?: string | null;
};

export async function getGitHubPullRequestText(
  repoInfo: ResolvedRepoInfo,
  pullRequestNumber: number,
): Promise<string | null> {
  if (repoInfo.provider !== "github" || !repoInfo.owner || !repoInfo.name) {
    return null;
  }

  try {
    const response = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(repoInfo.owner)}/${encodeURIComponent(repoInfo.name)}/pulls/${pullRequestNumber}`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
          "User-Agent": "linear-release",
        },
      },
    );

    if (!response.ok) {
      return null;
    }

    const pullRequest = (await response.json()) as PullRequestResponse;
    return [pullRequest.title, pullRequest.body].filter(Boolean).join("\n");
  } catch {
    return null;
  }
}
