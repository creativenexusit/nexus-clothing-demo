import { configureStore } from '@reduxjs/toolkit'
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist'
import storage from 'redux-persist/lib/storage'
import { combineReducers } from '@reduxjs/toolkit'

// ─── Local State Slices ───────────────────────────────────────────────────────
import authReducer from '@features/auth/authSlice'
import cartReducer from '@features/cart/cartSlice'
import uiReducer from '@features/ui/uiSlice'
import wishlistReducer from '@features/wishlist/wishlistSlice'

// ─── RTK Query API slices (ALL APIs in one place) ─────────────────────────────
import { authApi } from '@features/auth/authApi'
import { productsApi } from '@features/products/productsApi'
import { categoriesApi } from '@features/categories/categoriesApi'
import { cartApi } from '@features/cart/cartApi'
import { ordersApi } from '@features/orders/ordersApi'
import { wishlistApi } from '@features/wishlist/wishlistApi'
import { reviewsApi } from '@features/reviews/reviewsApi'
import { couponsApi } from '@features/coupons/couponsApi'
import { paymentsApi } from '@features/payments/paymentsApi'
import { deliveryApi } from '@features/delivery/deliveryApi'
import { notificationsApi } from '@features/notifications/notificationsApi'
import { usersApi } from '@features/users/usersApi'
// Admin
import { adminUsersApi } from '@features/admin/users/adminUsersApi'
import { adminOrdersApi } from '@features/admin/orders/adminOrdersApi'
import { adminProductsApi } from '@features/admin/products/adminProductsApi'
import { adminCategoriesApi } from '@features/admin/categories/adminCategoriesApi'
import { adminAnalyticsApi } from '@features/admin/analytics/adminAnalyticsApi'
import { adminAccountingApi } from '@features/admin/accounting/adminAccountingApi'
import { settingsApi } from '@features/settings/settingsApi'
import { adminCouponsApi } from '@features/admin/coupons/adminCouponsApi'
import { adminStaffApi } from '@features/admin/staff/adminStaffApi'
// Staff
import { staffOrdersApi } from '@features/staff/orders/staffOrdersApi'
import { adminDeliveryApi } from '@features/admin/delivery/adminDeliveryApi'
import { adminLogsApi } from '@features/admin/logs/adminLogsApi'
import { bannerApi } from '@features/banners/bannerApi'

// ─── Persist Config (only persist auth + cart locally) ───────────────────────
const authPersistConfig = { key: 'auth', storage, whitelist: ['user', 'isAuthenticated'] }
const cartPersistConfig = { key: 'cart', storage, whitelist: ['items', 'coupon'] }
const wishlistPersistConfig = { key: 'wishlist', storage, whitelist: ['items'] }

const rootReducer = combineReducers({
  // Persisted local state
  auth: persistReducer(authPersistConfig, authReducer),
  cart: persistReducer(cartPersistConfig, cartReducer),
  wishlist: persistReducer(wishlistPersistConfig, wishlistReducer),
  // Non-persisted local state
  ui: uiReducer,
  // RTK Query API reducers
  [authApi.reducerPath]: authApi.reducer,
  [productsApi.reducerPath]: productsApi.reducer,
  [categoriesApi.reducerPath]: categoriesApi.reducer,
  [cartApi.reducerPath]: cartApi.reducer,
  [ordersApi.reducerPath]: ordersApi.reducer,
  [wishlistApi.reducerPath]: wishlistApi.reducer,
  [reviewsApi.reducerPath]: reviewsApi.reducer,
  [couponsApi.reducerPath]: couponsApi.reducer,
  [paymentsApi.reducerPath]: paymentsApi.reducer,
  [deliveryApi.reducerPath]: deliveryApi.reducer,
  [notificationsApi.reducerPath]: notificationsApi.reducer,
  [usersApi.reducerPath]: usersApi.reducer,
  [adminUsersApi.reducerPath]: adminUsersApi.reducer,
  [adminOrdersApi.reducerPath]: adminOrdersApi.reducer,
  [adminProductsApi.reducerPath]: adminProductsApi.reducer,
  [adminCategoriesApi.reducerPath]: adminCategoriesApi.reducer,
  [adminAnalyticsApi.reducerPath]: adminAnalyticsApi.reducer,
  [adminAccountingApi.reducerPath]: adminAccountingApi.reducer,
  [settingsApi.reducerPath]: settingsApi.reducer,
  [adminCouponsApi.reducerPath]: adminCouponsApi.reducer,
  [adminStaffApi.reducerPath]: adminStaffApi.reducer,
  [staffOrdersApi.reducerPath]: staffOrdersApi.reducer,
  [adminDeliveryApi.reducerPath]: adminDeliveryApi.reducer,
  [adminLogsApi.reducerPath]: adminLogsApi.reducer,
  [bannerApi.reducerPath]: bannerApi.reducer,
})

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(
      authApi.middleware,
      productsApi.middleware,
      categoriesApi.middleware,
      cartApi.middleware,
      ordersApi.middleware,
      wishlistApi.middleware,
      reviewsApi.middleware,
      couponsApi.middleware,
      paymentsApi.middleware,
      deliveryApi.middleware,
      notificationsApi.middleware,
      usersApi.middleware,
      adminUsersApi.middleware,
      adminOrdersApi.middleware,
      adminProductsApi.middleware,
      adminCategoriesApi.middleware,
      adminAnalyticsApi.middleware,
      adminAccountingApi.middleware,
      settingsApi.middleware,
      adminCouponsApi.middleware,
      adminStaffApi.middleware,
      staffOrdersApi.middleware,
      adminDeliveryApi.middleware,
      adminLogsApi.middleware,
      bannerApi.middleware,
    ),
  devTools: import.meta.env.DEV,
})

export const persistor = persistStore(store)

/** @typedef {ReturnType<typeof store.getState>} RootState */
/** @typedef {typeof store.dispatch} AppDispatch */
