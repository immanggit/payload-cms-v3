import { cookies } from 'next/headers'
import { redirect, notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import Link from 'next/link'
import Image from 'next/image'
import type { Post, User } from '@/payload-types'

interface UserProfilePageProps {
  params: {
    id: string
  }
}

export default async function UserProfilePage({ params }: UserProfilePageProps) {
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

  // Get the profile user
  let user: User | null = null
  try {
    const userResult = await payload.findByID({
      collection: 'users',
      id: parseInt(id),
      depth: 2,
    })
    user = userResult
  } catch (error) {
    console.error('Error fetching user:', error)
    notFound()
  }

  if (!user) {
    notFound()
  }

  // Check if this is the current user's own profile
  const isOwnProfile = currentUser && currentUser.id === user.id

  // Get user's posts
  let posts: Post[] = []
  try {
    const postsResult = await payload.find({
      collection: 'posts',
      where: {
        author: {
          equals: user.id,
        },
      },
      depth: 2,
      sort: '-createdAt',
      limit: 50,
    })
    posts = postsResult.docs
  } catch (error) {
    console.error('Error fetching posts:', error)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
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
    <div className="profile-container">
      {/* Navigation */}
      <nav className="navbar">
        <div className="nav-brand">
          <Link href="/">SocialCMS</Link>
        </div>
        <div className="nav-links">
          <Link href="/" className="nav-link">Feed</Link>
          <Link href="/posts/create" className="nav-link create-post-btn">Create Post</Link>
          <Link href="/profile" className="nav-link">My Profile</Link>
          <form action="/api/users/logout" method="POST" className="logout-form">
            <button type="submit" className="nav-link logout-btn">Logout</button>
          </form>
        </div>
      </nav>

      {/* Back to Feed Link */}
      <div className="user-profile-header">
        <Link href="/" className="back-link">
          ← Back to Feed
        </Link>
      </div>

      {/* Profile Header */}
      <div className="profile-header">
        <div className="profile-info">
          <div className="profile-avatar">
            {user.avatar && typeof user.avatar === 'object' && user.avatar.url ? (
              <Image
                src={user.avatar.url}
                alt={user.avatar.alt || 'Profile picture'}
                width={120}
                height={120}
                className="avatar-image"
              />
            ) : (
              <div className="avatar-placeholder">
                {getDisplayName(user).charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="profile-details">
            <h1 className="profile-name">{getDisplayName(user)}</h1>
            <p className="profile-email">{user.email}</p>
            {user.bio && <p className="profile-bio">{user.bio}</p>}
            <div className="profile-meta">
              <span className="profile-role">{user.role}</span>
              <span className="profile-joined">Joined {formatDate(user.createdAt)}</span>
              <span className="profile-posts-count">{posts.length} posts</span>
            </div>
          </div>
        </div>
        {isOwnProfile && (
          <div className="profile-actions">
            <Link href="/profile/edit" className="edit-profile-btn">
              Edit Profile
            </Link>
          </div>
        )}
      </div>

      {/* Posts Section */}
      <div className="profile-posts">
        <h2>{isOwnProfile ? 'My Posts' : `${getDisplayName(user)}'s Posts`}</h2>
        {posts.length > 0 ? (
          <div className="posts-grid">
            {posts.map((post) => (
              <div key={post.id} className="post-card">
                <Link href={`/posts/${post.id}`} className="post-content">
                  <h3 className="post-title">{post.title}</h3>
                  {post.content && (
                    <p className="post-text">
                      {post.content.length > 150
                        ? `${post.content.substring(0, 150)}...`
                        : post.content}
                    </p>
                  )}
                  {post.media && typeof post.media === 'object' && post.media.url && (
                    <div className="post-media">
                      <Image
                        src={post.media.url}
                        alt={post.media.alt || 'Post media'}
                        width={400}
                        height={200}
                        style={{ objectFit: 'cover' }}
                      />
                    </div>
                  )}
                  {post.tags && post.tags.length > 0 && (
                    <div className="post-tags">
                      {post.tags.map((tagObj, index) => (
                        <span key={index} className="tag">
                          {tagObj.tag}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="post-date">
                    {formatDate(post.createdAt)}
                  </div>
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-posts">
            <p>
              {isOwnProfile 
                ? "You haven't created any posts yet." 
                : `${getDisplayName(user)} hasn't created any posts yet.`
              }
            </p>
            {isOwnProfile && (
              <Link href="/posts/create" className="create-first-post-btn">
                Create Your First Post
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}