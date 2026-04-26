const GITHUB_USERNAME_PATTERN = /^[a-zA-Z0-9](?:-?[a-zA-Z0-9]){0,38}$/;

export function isValidGitHubUsername(username: string): boolean {
  return GITHUB_USERNAME_PATTERN.test(username);
}

export function extractGitHubUsername(input: string): string | null {
  const trimmedInput = input.trim();

  if (!trimmedInput) {
    return null;
  }

  if (isValidGitHubUsername(trimmedInput)) {
    return trimmedInput;
  }

  try {
    const parsedUrl = new URL(trimmedInput);
    if (!['github.com', 'www.github.com'].includes(parsedUrl.hostname)) {
      return null;
    }

    const [username] = parsedUrl.pathname.split('/').filter(Boolean);
    return username && isValidGitHubUsername(username) ? username : null;
  } catch {
    const match = trimmedInput.match(/github\.com\/([A-Za-z0-9-]{1,39})/);
    return match?.[1] && isValidGitHubUsername(match[1]) ? match[1] : null;
  }
}

export function normalizeProfileUrl(input: string): string {
  return input.trim().replace(/\/+$/, '');
}