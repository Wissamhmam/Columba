import React, { useContext, useEffect } from 'react'
import { ShopContext } from '../context/shopContextInstance';
import axios from 'axios';
import { toast } from 'react-toastify';

const Login = () => {
  const [currentState, setCurrentState] = React.useState('Login');
  const { token, setToken, navigate, backendUrl } = useContext(ShopContext);

  const [name, setName] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [email, setEmail] = React.useState('');

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    try {
      if (currentState === 'Sign Up') {
        const response = await axios.post(backendUrl + "/api/user/register", { name, email, password });
        if (response.data.success) {
          setToken(response.data.token);
          localStorage.setItem('token', response.data.token);
        } else {
          toast.error(response.data.message);
        }
      } else {
        const response = await axios.post(backendUrl + "/api/user/login", { email, password });
        if (response.data.success) {
          setToken(response.data.token);
          localStorage.setItem('token', response.data.token);
        } else {
          toast.error(response.data.message);
        }
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || error.message);
    }
  }

  useEffect(() => {
    if (token) navigate('/');
  }, [token, navigate]);

  return (
    <form
      onSubmit={onSubmitHandler}
      className='flex flex-col items-center w-[90%] sm:max-w-96 m-auto mt-14 gap-4 text-gray-800'
      aria-label={currentState === 'Login' ? 'Formulaire de connexion' : 'Formulaire d\'inscription'}
    >
      <div className='inline-flex items-center gap-2 mb-2 mt-10'>
        <p className='prata-regular text-3xl'>{currentState}</p>
        <hr className='border-none h-[1.5px] w-8 bg-gray-800' />
      </div>

      {currentState !== 'Login' && (
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          type="text"
          className='w-full px-3 py-2 border border-gray-800'
          placeholder='Nom'
          required
          aria-label='Nom'
        />
      )}

      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        type="email"
        className='w-full px-3 py-2 border border-gray-800'
        placeholder='Email'
        required
        aria-label='Adresse e-mail'
      />
      <input
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        type="password"
        className='w-full px-3 py-2 border border-gray-800'
        placeholder='Mot de passe'
        required
        minLength={8}
        aria-label='Mot de passe'
      />

      <div className='w-full flex justify-between text-sm mt-[-8px]'>
        <p className='cursor-pointer text-gray-500'>Mot de passe oublié?</p>
        {currentState === 'Login'
          ? <p onClick={() => setCurrentState('Sign Up')} className='cursor-pointer hover:underline'>Créer un compte</p>
          : <p onClick={() => setCurrentState('Login')} className='cursor-pointer hover:underline'>Se connecter</p>
        }
      </div>

      <button className='bg-black text-white font-light px-8 py-2 mt-4 hover:bg-gray-800 transition-colors w-full'>
        {currentState === 'Login' ? 'Se connecter' : "S'inscrire"}
      </button>
    </form>
  )
}

export default Login
