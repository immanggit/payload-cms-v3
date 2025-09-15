import { cookies } from 'next/headers'
import { redirect, notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import Link from 'next/link'
import Image from 'next/image'
import type { Post, User } from '@/payload-types'

interface PostDetailPageProps {
  params: {
    id: string
  }
}

export default async function PostDetailPage({ params }: PostDetailPageProps) {
  const { id } = params
  const cookieStore = await cookies()
  const token = cookieStore.get('payload-token')?.value

  if (!token) {
    redirect('/auth/login')
  }

  const payload = await getPayload({ config })

  // Get current user for navigation
  let currentUser: User | null = null
  try {
    const { user: authUser } = await payload.auth({
      headers: new Headers({
        cookie: `payload-token=${token}`
      })
    })
    if (authUser) {
      currentUser = authUser as User
    }
  } catch (error) {
    console.error('Error fetching current user:', error)
    redirect('/auth/login')
  }

  // Get the post
  let post: Post | null = null
  try {
    const postResult = await payload.findByID({
      collection: 'posts',
      id: parseInt(id),
      depth: 2,
    })
    post = postResult
  } catch (error) {
    console.error('Error fetching post:', error)
    notFound()
  }

  if (!post) {
    notFound()
  }

  const author = post.author as User
  const isOwnPost = currentUser && author && currentUser.id === author.id

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getDisplayName = (user: User) => {
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`
    }
    if (user.firstName) {
      return user.firstName
    }
    return user.email.split('@')[0]
  }

  return (
    <div className="post-detail-container">
      {/* Navigation */}
      <nav className="navbar">
        <div className="nav-brand">
          <Link href="/">SocialCMS</Link>
        </div>
        <div className="nav-links">
          <Link href="/" className="nav-link">Feed</Link>
          <Link href="/posts/create" className="nav-link create-post-btn">Create Post</Link>
          <Link href="/profile" className="nav-link">Profile</Link>
          <form action="/api/users/logout" method="POST" className="logout-form">
            <button type="submit" className="nav-link logout-btn">Logout</button>
          </form>
        </div>
      </nav>

      {/* Back Navigation */}
      <div className="post-detail-header">
        <Link href="/" className="back-link">
          ← Back to Feed
        </Link>
      </div>

      {/* Post Content */}
      <article className="post-detail">
        <header className="post-detail-meta">
          <div className="author-section">
            <Link href={`/users/${author.id}`} className="author-link">
              <div className="author-avatar">
                {author.avatar && typeof author.avatar === 'object' && author.avatar.url ? (
                  <Image
                    src={author.avatar.url}
                    alt={author.avatar.alt || 'Author avatar'}
                    width={50}
                    height={50}
                    className="avatar-image-small"
                  />
                ) : (
                  <div className="avatar-placeholder-small">
                    {getDisplayName(author).charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="author-info">
                <h3 className="author-name">{getDisplayName(author)}</h3>
                <p className="post-date">{formatDate(post.createdAt)}</p>
              </div>
            </Link>
          </div>
          {isOwnPost && (
            <div className="post-actions">
              <Link href={`/posts/${post.id}/edit`} className="edit-post-btn">
                Edit Post
              </Link>
            </div>
          )}
        </header>

        <div className="post-detail-content">
          <h1 className="post-detail-title">{post.title}</h1>
          
          {post.media && typeof post.media === 'object' && post.media.url && (
            <div className="post-detail-media">
              <Image
                src={post.media.url}
                alt={post.media.alt || 'Post media'}
                width={800}
                height={400}
                style={{ objectFit: 'cover' }}
                className="post-media-image"
              />
            </div>
          )}

          {post.content && (
            <div className="post-detail-text">
              {post.content.split('\n').map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          )}

          {post.tags && post.tags.length > 0 && (
            <div className="post-detail-tags">
              <h4>Tags:</h4>
              <div className="tags-list">
                {post.tags.map((tagObj, index) => (
                  <span key={index} className="tag">
                    {tagObj.tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <footer className="post-detail-footer">
          <div className="post-stats">
            <span className="post-created">Created: {formatDate(post.createdAt)}</span>
            {post.updatedAt !== post.createdAt && (
              <span className="post-updated">Updated: {formatDate(post.updatedAt)}</span>
            )}
          </div>
        </footer>
      </article>

      {/* Related Posts or Author's Other Posts */}
      <section className="related-posts">
        <h2>More from {getDisplayName(author)}</h2>
        <div className="related-posts-note">
          <Link href={`/users/${author.id}`} className="view-profile-link">
            View {getDisplayName(author)}'s Profile →
          </Link>
        </div>
      </section>
    </div>
  )
}