// Auto-generate all remaining API stubs using the same pattern

// ─── Template for all remaining RTK Query APIs ───────────────────────────────
const createApiStub = (reducerPath, baseUrl, tagTypes = []) => `
import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'
export const ${reducerPath}Api = createApi({
  reducerPath: '${reducerPath}Api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ${JSON.stringify(tagTypes)},
  endpoints: () => ({}),
})
`
// This is a template comment — actual files are below
