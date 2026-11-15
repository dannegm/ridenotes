import { execSync } from 'node:child_process';

const readGitCommit = () => {
    try {
        return execSync('git rev-parse HEAD', {
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'ignore'],
        }).trim();
    } catch {
        return null;
    }
};

export const getAppMetadata = ({
    pkg,
    env = process.env,
    now = new Date(),
    gitCommit = readGitCommit,
} = {}) => {
    const commit = env.VERCEL_GIT_COMMIT_SHA || gitCommit() || 'unknown';

    return {
        name: pkg.name,
        version: pkg.version,
        commit,
        shortCommit: commit.slice(0, 7),
        branch: env.VERCEL_GIT_COMMIT_REF ?? null,
        environment: env.VERCEL_ENV ?? 'local',
        builtAt: now.toISOString(),
    };
};

export const appMetadataPlugin = metadata => ({
    name: 'app-metadata',
    configureServer(server) {
        server.middlewares.use('/version.json', (_, res) => {
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Cache-Control', 'no-store');
            res.end(JSON.stringify(metadata));
        });
    },
    generateBundle() {
        this.emitFile({
            type: 'asset',
            fileName: 'version.json',
            source: `${JSON.stringify(metadata, null, 4)}\n`,
        });
    },
});
