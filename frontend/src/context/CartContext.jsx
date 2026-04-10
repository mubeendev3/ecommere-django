import { createContext, useContext, useState, useEffect } from "react";
import { authFetch, getAccessToken } from "../utils/auth";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;
    const [cartItems, setCartItems] = useState([]);
    const [total, setTotal] = useState(0);

    // ✅ Fetch Cart from Backend (only if logged in)
    const fetchCart = async () => {
        try {
            const res = await authFetch(`${BASEURL}/store/cart/`);

            if (!res.ok) return; // ✅ prevent crash on 401

            const data = await res.json();
            setCartItems(data.items || []);
            setTotal(data.total || 0);
        } catch (error) {
            console.error("Error fetching cart:", error);
        }
    };

    // ✅ FIX: only call if token exists
    useEffect(() => {
        if (getAccessToken()) {
            fetchCart();
        }
    }, []);

    // ✅ Add Product to Cart
    const addToCart = async (productId) => {
        try {
            const res = await authFetch(`${BASEURL}/store/cart/add/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ product_id: productId }),
            });

            if (res.ok) fetchCart();
        } catch (error) {
            console.error("Error adding to cart:", error);
        }
    };

    // ✅ Remove Product from Cart
    const removeFromCart = async (itemId) => {
        try {
            const res = await authFetch(`${BASEURL}/store/cart/remove/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ item_id: itemId }),
            });

            if (res.ok) fetchCart();
        } catch (error) {
            console.error("Error removing from cart:", error);
        }
    };

    // ✅ Update Quantity
    const updateQuantity = async (itemId, quantity) => {
        if (quantity < 1) {
            await removeFromCart(itemId);
            return;
        }

        try {
            const res = await authFetch(`${BASEURL}/store/cart/update/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ item_id: itemId, quantity }),
            });

            if (res.ok) fetchCart();
        } catch (error) {
            console.error("Error updating quantity:", error);
        }
    };

    // ✅ Clear Cart (frontend only)
    const clearCart = () => {
        setCartItems([]);
        setTotal(0);
    };

    return (
        <CartContext.Provider
            value={{
                cartItems,
                total,
                addToCart,
                removeFromCart,
                updateQuantity,
                clearCart,
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);