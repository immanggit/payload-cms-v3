import type { CollectionConfig } from 'payload'

export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'author', 'createdAt'],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      maxLength: 200,
    },
    {
      name: 'content',
      type: 'textarea',
      required: false,
    },
    {
      name: 'media',
      type: 'upload',
      relationTo: 'media',
      required: false,
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'isPublished',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'tags',
      type: 'array',
      fields: [
        {
          name: 'tag',
          type: 'text',
        },
      ],
    },
  ],
  access: {
    // Anyone can read published posts
    read: ({ data }) => {
      if (data?.isPublished) return true
      return false
    },
    // Only authenticated users can create posts
    create: ({ req: { user } }) => {
      return !!user
    },
    // Users can only update their own posts, admins can update all
    update: ({ req: { user }, data }) => {
      if ((user as any)?.role === 'admin') return true
      return {
        author: {
          equals: user?.id,
        },
      }
    },
    // Users can only delete their own posts, admins can delete all
    delete: ({ req: { user }, data }) => {
      if ((user as any)?.role === 'admin') return true
      return {
        author: {
          equals: user?.id,
        },
      }
    },
  },
  hooks: {
    beforeChange: [
      ({ req, operation, data }) => {
        if (operation === 'create') {
          if (req.user) {
            data.author = req.user.id
          }
        }
        return data
      },
    ],
  },
}