import assert from 'node:assert/strict'
import test from 'node:test'
import { getPackageGallery } from '../src/features/offers/utils/package-gallery.js'

test('gallery follows only this package and its directly required accommodation types', () => {
  const packageA = {
    title: 'Package A',
    imageUrl: 'a-cover',
    images: [{ url: 'a-interior', altText: 'Interior A' }, { url: 'a-cover' }],
    requirements: [
      {
        accommodationType: {
          name: 'Cabana A',
          images: [{ url: 'a-unit-type' }, { url: 'a-interior' }],
        },
      },
    ],
  }
  const packageB = { title: 'Package B', images: [{ url: 'b-photo' }] }
  const galleryA = getPackageGallery(packageA)
  assert.deepEqual(
    galleryA.map(({ url }) => url),
    ['a-cover', 'a-interior', 'a-unit-type'],
  )
  assert.equal(galleryA[1].altText, 'Interior A')
  assert.equal(galleryA[2].altText, 'Cabana A accommodation photo')
  assert.deepEqual(
    getPackageGallery(packageB).map(({ url }) => url),
    ['b-photo'],
  )
  assert.deepEqual(getPackageGallery(packageA), galleryA)
})

test('associated accommodation photos are usable when package photos are absent', () => {
  const gallery = getPackageGallery({
    title: 'Stay',
    requirements: [
      {
        accommodationType: {
          name: 'Included Villa',
          images: [{ url: 'villa', altText: 'Villa balcony' }],
        },
      },
      { accommodationType: { name: 'Included Cabana', images: [{ url: 'cabana' }] } },
    ],
  })
  assert.deepEqual(
    gallery.map(({ url }) => url),
    ['villa', 'cabana'],
  )
  assert.equal(gallery[0].altText, 'Villa balcony')
})

test('missing relationships and empty image records produce no invented photos', () => {
  assert.deepEqual(
    getPackageGallery({
      title: 'Empty',
      images: [{ url: '' }],
      requirements: [{}, { accommodationType: { name: 'Empty type' } }],
    }),
    [],
  )
})
