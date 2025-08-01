import React, { useState } from 'react';
import { ShoppingCart, Check } from 'lucide-react';
import { useCart, CartItem } from '../contexts/CartContext';
import { useTranslation } from 'react-i18next';

interface AddToCartButtonProps {
  product: Omit<CartItem, 'quantity'>;
  className?: string;
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  iconOnly?: boolean;
}

export default function AddToCartButton({ 
  product, 
  className = '', 
  variant = 'primary',
  size = 'md',
  iconOnly = false
}: AddToCartButtonProps) {
  const { addToCart, isInCart } = useCart();
  const { t } = useTranslation();
  const [justAdded, setJustAdded] = useState(false);

  const handleAddToCart = () => {
    addToCart(product);
    setJustAdded(true);
    
    // Reset animation after 2 seconds
    setTimeout(() => {
      setJustAdded(false);
    }, 2000);
  };

  const baseClasses = iconOnly 
    ? "flex items-center justify-center rounded-lg transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-digital-orange-1/30"
    : "flex items-center justify-center space-x-2 font-semibold rounded-lg transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-digital-orange-1/30";
  
  const variantClasses = {
    primary: justAdded 
      ? "bg-brand-green text-white hover:bg-green-600" 
      : isInCart(product.id)
        ? "bg-grey-600 dark:bg-grey-700 text-white hover:bg-grey-700 dark:hover:bg-grey-600 transition-colors duration-300"
        : "bg-digital-orange-1 text-white hover:bg-digital-orange-2",
    secondary: justAdded
      ? "bg-brand-green/10 text-brand-green border-2 border-brand-green hover:bg-brand-green/20"
      : isInCart(product.id)
        ? "bg-grey-100 dark:bg-grey-800 text-grey-600 dark:text-grey-400 border-2 border-grey-300 dark:border-grey-700 hover:bg-grey-200 dark:hover:bg-grey-700 transition-colors duration-300"
        : "bg-white dark:bg-grey-900 text-digital-orange-1 border-2 border-digital-orange-1 hover:bg-digital-orange-1/10 dark:hover:bg-digital-orange-1/20 transition-colors duration-300"
  };

  const sizeClasses = iconOnly ? {
    sm: "w-8 h-8",
    md: "w-10 h-10", 
    lg: "w-12 h-12"
  } : {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-base",
    lg: "px-6 py-3 text-lg"
  };

  const iconSize = {
    sm: 14,
    md: 18,
    lg: 22
  };

  return (
    <button
      onClick={handleAddToCart}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      disabled={justAdded}
      title={justAdded ? t('cart.added') : isInCart(product.id) ? t('cart.inCart') : t('cart.addToCart')}
      aria-label={justAdded ? t('cart.added') : isInCart(product.id) ? t('cart.inCart') : t('cart.addToCart')}
    >
      {iconOnly ? (
        justAdded ? (
          <Check size={iconSize[size]} />
        ) : (
          <ShoppingCart size={iconSize[size]} />
        )
      ) : (
        <>
          {justAdded ? (
            <>
              <Check size={iconSize[size]} />
              <span>{t('cart.added')}</span>
            </>
          ) : (
            <>
              <ShoppingCart size={iconSize[size]} />
              <span>
                {isInCart(product.id) ? t('cart.inCart') : t('cart.addToCart')}
              </span>
            </>
          )}
        </>
      )}
    </button>
  );
}