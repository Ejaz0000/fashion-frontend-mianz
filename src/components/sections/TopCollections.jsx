import React from 'react'
import ImageComponent from '../shared/ImageComponent'
import Link from 'next/link'

const TopCollections = ({collections = []}) => {
  return (
    <section className="w-full bg-white py-16 px-4 md:px-6 lg:px-12">
      <div className="max-w-7xl mx-auto">
           <div className='grid grid-cols-2 gap-6'>
              <div>
                <h2 className='text-4xl font-normal mb-4 text-gray-600'>Top Collections</h2>
                <div className='w-20 h-1 rounded-full' style={{ backgroundColor: 'var(--accent-orange)' }} />
              </div>
              <div className='text-right'>
                <Link
              href="/products"
              className="text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
            >
              View All
            </Link>
              </div>
           </div>
              <div className='mt-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6'>
                {collections?.slice(0, 3)?.map(collection => (
                  <Link href={`/products?collection=${collection?.slug}`} key={collection?.id} className='bg-white shadow-md rounded-full overflow-hidden relative cursor-pointer border border-gray-300 hover:shadow-lg transition-all p-1'>
                    <ImageComponent src={collection?.image_url} alt={collection?.name} className='w-full aspect-square rounded-full object-cover' />
                    <div className='absolute bg-white bottom-1/4 left-0 py-2 pr-4 pl-8 rounded-r-full'>
                      <h3 className='text-lg font-medium text-gray-800'>{collection?.name}</h3>
                      <p className='text-sm text-gray-600'>{collection?.description}</p>
                    </div>
                  </Link>
                ))}
              </div>

        </div>
    </section>
  )
}

export default TopCollections