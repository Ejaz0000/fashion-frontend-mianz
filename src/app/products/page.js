import { cookies } from 'next/headers';
import ProductsPage from '@/components/products/ProductsPage';
import { axiosInstance } from '@/utils/axiosInstance';

export const metadata = {
  title: 'All Products - Mianz Fashion | Men, Women & Kids Clothing',
  description: 'Browse the complete Mianz Fashion catalog including jackets, t-shirts, pants, and more for men, women, and kids.',
  keywords: 'Mianz Fashion products, men clothing, women clothing, kids clothing, jackets, t-shirts, pants, fashion ecommerce',
  openGraph: {
    title: 'All Products - Mianz Fashion',
    description: 'Browse all fashion products for men, women, and kids',
    type: 'website',
  },
};

/**
 * Fetch products data from API with filters and pagination
 */
async function getProductsData(searchParams) {
  try {
    // Get token from cookies (server-side)
    const cookieStore = await cookies();
    const token = cookieStore.get('user_token')?.value;

    // Build query params from searchParams
    const params = new URLSearchParams();
    
    // Pagination
    if (searchParams.page) params.append('page', searchParams.page);
    if (searchParams.page_size) params.append('page_size', searchParams.page_size);
    
    // Filters
    if (searchParams.category) params.append('category', searchParams.category);
    if (searchParams.collection) params.append('collection', searchParams.collection);
    if (searchParams.brand) params.append('brand', searchParams.brand);
    if (searchParams.min_price) params.append('min_price', searchParams.min_price);
    if (searchParams.max_price) params.append('max_price', searchParams.max_price);
    if (searchParams.search) params.append('search', searchParams.search);
    if (searchParams.is_featured) params.append('is_featured', searchParams.is_featured);
    if (searchParams.on_sale) params.append('on_sale', searchParams.on_sale);
    
    // Sorting
    if (searchParams.ordering) params.append('ordering', searchParams.ordering);

    const queryString = params.toString();
    const url = queryString ? `/products/?${queryString}` : '/products/';

    // Make request with token in headers
    const response = await axiosInstance.get(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });

    if (response.data && response.data.status) {
      // Handle nested data structure: data.data.items and data.data.pagination
      const nestedData = response.data.data;
      
      if (!nestedData) {
        console.error('nestedData is undefined');
        return { data: [], pagination: {}, meta: {} };
      }

      // Extract items from nestedData.data.items
      const items = nestedData.data?.items || nestedData.items || [];
      const pagination = nestedData.data?.pagination || nestedData.pagination || {};

      return {
        data: items,
        pagination: pagination,
        meta: pagination
      };
    }

    console.error('Invalid response status:', response.data);
    return { data: [], pagination: {}, meta: {} };
  } catch (error) {
    console.error('Error fetching products data:', error.message);
    console.error('Error details:', error.response?.data);
    return { data: [], pagination: {}, meta: {} };
  }
}

/**
 * Fetch categories and brands for filters
 */
async function getFiltersData() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('user_token')?.value;

    // Fetch categories
    const categoriesResponse = await axiosInstance.get('/categories/', {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });

    const collectionsResponse = await axiosInstance.get('/collections/', {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });

    // Fetch brands
    const brandsResponse = await axiosInstance.get('/brands/', {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });

    return {
      categories: categoriesResponse.data?.data || [],
      brands: brandsResponse.data?.data || [],
      collections: collectionsResponse.data?.data || []
    };
  } catch (error) {
    console.error('Error fetching filters data:', error.message);
    return { categories: [], brands: [], collections: [] };
  }
}

export default async function ProductsRoute({ searchParams }) {
  // Await searchParams as it's a promise in Next.js 15
  const params = await searchParams;
  
  // Fetch products and filters data
  const productsData = await getProductsData(params);
  const filtersData = await getFiltersData();

  return (
    <ProductsPage 
      initialProductsData={productsData}
      categoriesData={filtersData.categories}
      collectionsData={filtersData.collections}
      brandsData={filtersData.brands}
      initialSearchParams={params}
    />
  );
}
