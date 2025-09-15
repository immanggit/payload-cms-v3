import { headers as getHeaders } from 'next/headers.js'
import { getPayload } from 'payload'
import React from 'react'
import Link from 'next/link'

import config from '@/payload.config'
import './styles.css'

export default async function HomePage() {
  const headers = await getHeaders()
  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })
  const { user } = await payload.auth({ headers })

  // Fetch recent posts
  const posts = await payload.find({
    collection: 'posts',
    where: {
      isPublished: {
        equals: true,
      },
    },
    sort: '-createdAt',
    limit: 10,
    depth: 2,
  })

  return (
    <div className="home">
      <nav className="navbar">
        <div className="nav-brand">
          <Link href="/">SocialCMS</Link>
        </div>
        <div className="nav-links">
          {user ? (
            <>
              <Link href={`/profile/${user.id}`} className="nav-link">
                Profile
              </Link>
              <Link href="/posts/create" className="nav-link create-post-btn">
                Create Post
              </Link>
              <form action="/api/users/logout" method="POST" className="logout-form">
                <button type="submit" className="nav-link logout-btn">
                  Logout
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="nav-link">
                Login
              </Link>
              <Link href="/auth/register" className="nav-link">
                Register
              </Link>
            </>
          )}
        </div>
      </nav>

      <div className="content">
        <div className="feed-header">
          <h1>Latest Posts</h1>
          {user && (
            <Link href="/posts/create" className="create-post-button">
              + Create New Post
            </Link>
          )}
        </div>

        <div className="posts-feed">
          {posts.docs.length > 0 ? (
            posts.docs.map((post: any) => (
              <div key={post.id} className="post-card">
                <div className="post-header">
                  <Link href={`/profile/${post.author.id}`} className="author-info">
                    <div className="author-name">
                      {post.author.firstName} {post.author.lastName}
                    </div>
                    <div className="post-date">{new Date(post.createdAt).toLocaleDateString()}</div>
                  </Link>
                </div>

                <Link href={`/posts/${post.id}`} className="post-content">
                  <h3 className="post-title">{post.title}</h3>
                  {post.content && <p className="post-text">{post.content.substring(0, 200)}...</p>}
                  {post.media && (
                    <div className="post-media">
                      <img src={post.media.url} alt={post.media.alt || post.title} />
                    </div>
                  )}
                </Link>

                {post.tags && post.tags.length > 0 && (
                  <div className="post-tags">
                    {post.tags.map((tagObj: any, index: number) => (
                      <span key={index} className="tag">
                        #{tagObj.tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="no-posts">
              <p>
                No posts yet.{' '}
                {user ? 'Be the first to create one!' : 'Login to create the first post!'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
