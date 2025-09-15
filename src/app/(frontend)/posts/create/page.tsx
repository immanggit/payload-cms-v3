'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function CreatePostPage() {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    tags: '',
  })
  const [mediaFile, setMediaFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setMediaFile(e.target.files[0])
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      let mediaId = null

      // Upload media file if provided
      if (mediaFile) {
        const mediaFormData = new FormData()
        mediaFormData.append('file', mediaFile)
        mediaFormData.append('alt', formData.title)

        const mediaResponse = await fetch('/api/media', {
          method: 'POST',
          body: mediaFormData,
        })

        if (mediaResponse.ok) {
          const mediaData = await mediaResponse.json()
          mediaId = mediaData.doc.id
        } else {
          throw new Error('Failed to upload media')
        }
      }

      // Create post
      const postData: any = {
        title: formData.title,
        content: formData.content,
        isPublished: true,
      }

      if (mediaId) {
        postData.media = mediaId
      }

      // Parse tags
      if (formData.tags.trim()) {
        const tagArray = formData.tags
          .split(',')
          .map((tag) => ({ tag: tag.trim() }))
          .filter((tagObj) => tagObj.tag.length > 0)

        if (tagArray.length > 0) {
          postData.tags = tagArray
        }
      }

      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(postData),
      })

      const data = await response.json()

      if (response.ok) {
        router.push(`/posts/${data.doc.id}`)
      } else {
        setError(data.message || 'Failed to create post')
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="create-post-container">
      <div className="create-post-header">
        <Link href="/" className="back-link">
          ← Back to Feed
        </Link>
        <h1>Create New Post</h1>
      </div>

      <div className="create-post-card">
        <form onSubmit={handleSubmit} className="create-post-form">
          <div className="form-group">
            <label htmlFor="title">Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              disabled={loading}
              maxLength={200}
              placeholder="Enter your post title..."
            />
          </div>

          <div className="form-group">
            <label htmlFor="content">Content</label>
            <textarea
              id="content"
              name="content"
              value={formData.content}
              onChange={handleChange}
              disabled={loading}
              rows={8}
              placeholder="What's on your mind?"
            />
          </div>

          <div className="form-group">
            <label htmlFor="media">Media (Optional)</label>
            <input
              type="file"
              id="media"
              onChange={handleFileChange}
              disabled={loading}
              accept="image/*,video/*"
              className="file-input"
            />
            {mediaFile && (
              <div className="file-preview">
                <span>Selected: {mediaFile.name}</span>
                <button type="button" onClick={() => setMediaFile(null)} className="remove-file">
                  Remove
                </button>
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="tags">Tags (Optional)</label>
            <input
              type="text"
              id="tags"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              disabled={loading}
              placeholder="Enter tags separated by commas (e.g., technology, news, fun)"
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <div className="form-actions">
            <Link href="/" className="cancel-button">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading || !formData.title.trim()}
              className="submit-button"
            >
              {loading ? 'Creating...' : 'Create Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
