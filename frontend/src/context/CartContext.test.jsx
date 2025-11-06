import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, renderHook, act } from '@testing-library/react';
import { CartProvider, useCart } from './CartContext';

describe('CartContext', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should add items to cart', () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    const mockProduct = {
      id: 'p1',
      name: 'Test Product',
      price: 100,
      image: 'test.jpg',
    };

    act(() => {
      result.current.addToCart(mockProduct, 2);
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].qty).toBe(2);
    expect(result.current.items[0].product.name).toBe('Test Product');
  });

  it('should increment qty when adding existing item', () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    const mockProduct = {
      id: 'p1',
      name: 'Test Product',
      price: 100,
      image: 'test.jpg',
    };

    act(() => {
      result.current.addToCart(mockProduct, 1);
      result.current.addToCart(mockProduct, 1);
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].qty).toBe(2);
  });

  it('should update item quantity', () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    const mockProduct = {
      id: 'p1',
      name: 'Test Product',
      price: 100,
      image: 'test.jpg',
    };

    act(() => {
      result.current.addToCart(mockProduct, 2);
      result.current.updateQty('p1', 5);
    });

    expect(result.current.items[0].qty).toBe(5);
  });

  it('should remove item when qty is 0', () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    const mockProduct = {
      id: 'p1',
      name: 'Test Product',
      price: 100,
      image: 'test.jpg',
    };

    act(() => {
      result.current.addToCart(mockProduct, 2);
      result.current.updateQty('p1', 0);
    });

    expect(result.current.items).toHaveLength(0);
  });

  it('should remove item from cart', () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    const mockProduct = {
      id: 'p1',
      name: 'Test Product',
      price: 100,
      image: 'test.jpg',
    };

    act(() => {
      result.current.addToCart(mockProduct, 2);
      result.current.removeFromCart('p1');
    });

    expect(result.current.items).toHaveLength(0);
  });

  it('should calculate total correctly', () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    const product1 = { id: 'p1', name: 'Product 1', price: 100, image: 'test.jpg' };
    const product2 = { id: 'p2', name: 'Product 2', price: 200, image: 'test.jpg' };

    act(() => {
      result.current.addToCart(product1, 2);
      result.current.addToCart(product2, 1);
    });

    expect(result.current.getTotal()).toBe(400);
  });

  it('should calculate item count correctly', () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    const product1 = { id: 'p1', name: 'Product 1', price: 100, image: 'test.jpg' };
    const product2 = { id: 'p2', name: 'Product 2', price: 200, image: 'test.jpg' };

    act(() => {
      result.current.addToCart(product1, 2);
      result.current.addToCart(product2, 3);
    });

    expect(result.current.getItemCount()).toBe(5);
  });

  it('should clear cart', () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    const mockProduct = {
      id: 'p1',
      name: 'Test Product',
      price: 100,
      image: 'test.jpg',
    };

    act(() => {
      result.current.addToCart(mockProduct, 2);
      result.current.clearCart();
    });

    expect(result.current.items).toHaveLength(0);
  });

  it('should persist cart to localStorage', () => {
    const { result } = renderHook(() => useCart(), {
      wrapper: CartProvider,
    });

    const mockProduct = {
      id: 'p1',
      name: 'Test Product',
      price: 100,
      image: 'test.jpg',
    };

    act(() => {
      result.current.addToCart(mockProduct, 2);
    });

    const stored = JSON.parse(localStorage.getItem('mock-ecom-cart'));
    expect(stored).toHaveLength(1);
    expect(stored[0].productId).toBe('p1');
  });
});
