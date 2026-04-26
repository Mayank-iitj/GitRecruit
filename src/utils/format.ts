export function formatScore(score: number): string {
    return `${score}/100`;
}

export function formatPercent(score: number): string {
    return `${score.toFixed(0)}%`;
}

export function formatProfileUrl(url: string): string {
    return url.trim().replace(/\/+$/, '');
}

export function formatRelativeDate(dateString: string): string {
    const date = new Date(dateString);
    return Number.isNaN(date.getTime()) ? 'unknown date' : date.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
}