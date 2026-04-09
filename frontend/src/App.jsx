import { useState, useEffect } from 'react';

const BASE_URL = "http://127.0.0.1:8000";

function App() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetch(`${BASE_URL}/store/products/`)
      .then(response => response.json())
      .then(data => setProducts(data))
      .catch(error => console.error('Error:', error));
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Products</h1>

      <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map(product => (
          <li
            key={product.id}
            className="border border-gray-300 rounded-xl p-4 shadow hover:shadow-lg transition"
          >
            {/* Image — API returns path like /media/products/...; must match Django MEDIA_URL on root */}
            {product.image ? (
              <img
                src={product.image.startsWith('http') ? product.image : `${BASE_URL}${product.image}`}
                alt={product.name}
                className="w-full h-40 object-cover rounded-md mb-3"
              />
            ) : (
              <div className="w-full h-40 rounded-md mb-3 bg-gray-100 flex items-center justify-center text-sm text-gray-400">
                No image
              </div>
            )}

            {/* Name */}
            <h2 className="text-lg font-semibold">{product.name}</h2>

            {/* Description */}
            <p className="text-sm text-gray-500">{product.description}</p>

            {/* Price */}
            <p className="text-green-600 font-bold mt-2">
              Rs. {product.price}
            </p>

            {/* Category */}
            <p className="text-xs text-gray-400 mt-1">
              {product.category.name}
            </p>

            {/* Date */}
            <p className="text-xs text-gray-300">
              {new Date(product.created_at).toLocaleDateString()}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;