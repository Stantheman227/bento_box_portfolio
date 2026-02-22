export const config = { runtime: 'edge' }

export default async function handler(req: Request) {
  if (req.method !== 'GET') {
    return new Response('Method not allowed', { status: 405 })
  }

  try {
    const res = await fetch('https://api.github.com/users/piotrgosiewski', {
      headers: { Accept: 'application/vnd.github.v3+json' },
    })

    if (!res.ok) {
      return new Response('GitHub API error', { status: res.status })
    }

    const data = await res.json()

    return new Response(
      JSON.stringify({
        publicRepos: data.public_repos,
        followers: data.followers,
        avatarUrl: data.avatar_url,
        bio: data.bio,
      }),
      {
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 's-maxage=3600',
        },
      },
    )
  } catch {
    return new Response('Internal error', { status: 500 })
  }
}
