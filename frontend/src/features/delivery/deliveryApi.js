import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'
export const deliveryApi = createApi({ reducerPath: 'deliveryApi', baseQuery: baseQueryWithReauth, endpoints: () => ({}) })
