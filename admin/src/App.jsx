import React, { Suspense, lazy, useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import { Route, Routes } from 'react-router-dom'
import Login from './components/Login'
import { ToastContainer } from 'react-toastify'

const List = lazy(() => import('./pages/List'))
const Orders = lazy(() => import('./pages/Orders'))
const Add = lazy(() => import('./pages/Add'))

const App = () => {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');

  useEffect(() => {
    localStorage.setItem('token', token);
  }, [token]);

  return (
    <div className='min-h-screen'>
      <ToastContainer />
      {token === ''
        ? <Login setToken={setToken} />
        : <>
          <Navbar setToken={setToken} />
          <hr className='border-gray-300' />
          <div className='flex w-full'>
            <Sidebar />
            <main className='w-[70%] mx-auto ml-[max(5vw,25px)] my-8 text-gray-600 text-base'>
              <Suspense fallback={<p className='text-gray-400'>Chargement...</p>}>
                <Routes>
                  <Route path='/add' element={<Add token={token} />} />
                  <Route path='/list' element={<List token={token} />} />
                  <Route path='/orders' element={<Orders token={token} />} />
                  <Route path='*' element={<Orders token={token} />} />
                </Routes>
              </Suspense>
            </main>
          </div>
        </>
      }
    </div>
  )
}

export default App
