import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ArrowLeft, Check } from 'lucide-react'
import { authService } from '../services/auth/authService.js'
import { useStore } from '../store/useStore.js'
import { firebaseConfigured } from '../services/firebase/firebaseConfig.js'
import { createFirebaseAccount, signInFirebase } from '../services/firebase/firebaseAuth.js'

export default function AuthApp({mode='login'}){
  const [show,setShow]=useState(false)
  const [loading,setLoading]=useState(false)
  const [error,setError]=useState('')
  const navigate=useNavigate()
  const register=mode==='register'
  const setAuthenticated=useStore((state)=>state.setAuthenticated)
  const updateProfile=useStore((state)=>state.updateProfile)
  const submit=async (event)=>{event.preventDefault(); const data=new FormData(event.currentTarget); const email=String(data.get('email')||''); const password=String(data.get('password')||''); const name=String(data.get('name')||''); if(!email||!password){setError('Please complete the required fields.');return} if(password.length<8){setError('Password must contain at least 8 characters.');return} if(register&&password!==data.get('confirm')){setError('Passwords do not match.');return} setError('');setLoading(true); try { let session; if(firebaseConfigured){ const user=register?await createFirebaseAccount({name,email,password}):await signInFirebase({email,password}); session={name:user.displayName||name||email.split('@')[0],email:user.email}; } else { session=register?authService.register({name,email}):authService.login({email}); } updateProfile({name:session.name,email:session.email||email}); setAuthenticated(true); navigate('/dashboard'); } catch(caught){const code=caught?.code||'';if(code.includes('email-already-in-use'))setError('An account already exists for this email address.');else if(code.includes('invalid-credential')||code.includes('wrong-password'))setError('Email or password is incorrect.');else if(code.includes('invalid-email'))setError('Enter a valid email address.');else setError(caught?.message||'Authentication could not be completed.')} finally{setLoading(false)}}
  return <main className="auth-page"><Link to="/" className="auth-back"><ArrowLeft size={18}/> Back to OMYRA</Link><section className="auth-visual"><Link to="/" className="brand light"><span className="brand-mark">O</span><span>OMYRA</span></Link><div><span className="section-kicker">THE SCIENCE OF BETTER FOOD</span><h1>{register?'Begin with better food understanding.':'Welcome back.'}</h1><p>{register?'Create your workspace to explore recipes, compare nutrition and organise your food choices.':'Continue exploring the nutritional intelligence behind every meal.'}</p></div></section><section className="auth-form-wrap"><form className="auth-form" onSubmit={submit}>
    <div className="auth-heading"><span>{register?'CREATE ACCOUNT':'MEMBER LOGIN'}</span><h2>{register?'Join OMYRA':'Sign in to OMYRA'}</h2></div>
    {error&&<div className="form-error" role="alert">{error}</div>}<div className="demo-note"><Check size={15}/> {firebaseConfigured?'Firebase Authentication is configured':'Demo authentication mode · no account data is sent to a server'}</div>
    {register&&<label>Full name<input name="name" type="text" placeholder="Tunmise Olayinka" required/></label>}
    <label>Email address<input name="email" type="email" placeholder="you@example.com" required/></label>
    <label>Password<div className="password-field"><input name="password" type={show?'text':'password'} placeholder="At least 8 characters" required/><button type="button" onClick={()=>setShow(!show)} aria-label="Toggle password visibility">{show?<EyeOff/>:<Eye/>}</button></div></label>
    {register&&<label>Confirm password<input name="confirm" type={show?'text':'password'} placeholder="Repeat your password" required/></label>}
    {!register&&<div className="form-options"><label className="check-label"><input type="checkbox"/> Remember me</label><a href="#forgot">Forgot password?</a></div>}
    {register&&<label className="check-label terms"><input type="checkbox" required/> I agree to the Terms and Privacy Policy</label>}
    <button className="button primary full" disabled={loading}>{loading?'Opening workspace...':register?'Create account':'Sign In'}</button>
    <p className="auth-switch">{register?'Already have an account?':'New to OMYRA?'} <Link to={register?'/login':'/register'}>{register?'Sign in':'Create an account'}</Link></p>
  </form></section></main>
}
