import { useState, useEffect } from "react";
import { Alert, Text, TextInput, View } from 'react-native';
import { // for email/password authentication: 
         createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification,
         // for logging out:
         signOut
  } from "firebase/auth";
import { Button } from 'react-native-paper';
import { emailOf } from '../utils';
import styles from '../styles';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { // for Firestore access (to store messages)
  collection, addDoc, setDoc,
  query, where, getDocs
} from "firebase/firestore";
/**
 * SignInOutPScreen Component
 * 
 * This component provides user authentication functionality, allowing users to sign in,
 * sign up, and sign out using their email and password.
 * 
 * @component
 * @param {Object} route.params - loginProps, auth, and firebaseProps
 * @param {Object} navigation - React Navigation navigation object.
 * @returns {JSX.Element} The Sign in screen a user sees in the beginning
 */
export default function SignInOutPScreen( {route,navigation} ) {
    

  const [errorMsg, setErrorMsg] = useState('');
  const { firebaseProps,defaultEmail,defaultPassword,loggedInUser,setLoggedInUser } = route.params;
  const db = firebaseProps.db;
  const auth= firebaseProps.auth;

  // Shared state for authentication 
  const [email, setEmail] = useState(defaultEmail); // Provide default email for testing
  console.log(email);
  const [password, setPassword] = useState(defaultPassword); // Provide default passwored for testing
  // const [email, setEmail] = useState(''); // Provide default email for testing
  // const [password, setPassword] = useState(''); // Provide default passwored for testing
  // const [loggedInUser, setLoggedInUser] = useState(null);
  /** 
   * Function to log out the user. 
   */
  function logOut() {
    console.log('logOut'); 
    console.log(`logOut: emailOf(auth.currentUser)=${emailOf(auth.currentUser)}`);
    console.log(`logOut: emailOf(loggedInUser)=${emailOf(loggedInUser)}`);
    console.log(`logOut: setLoggedInUser(null)`);
    setLoggedInUser(null);
    console.log('logOut: signOut(auth)');
    signOut(auth); // Will eventually set auth.currentUser to null     
  }
  console.log("EMAIL",defaultEmail);
  const loginProps = { 
                      defaultEmail, defaultPassword, 
                      email, setEmail, 
                      password, setPassword, 
                      loggedInUser, setLoggedInUser, logOut
                     }


  
  

      /**
       * 
       * @param {string} userId a users uid
       * @returns the user profile if it has been creating, otherwise prints out a 
       * message indicating that the document doesn't exist yet
       */
      async function getUserProfile(userId) {
        const sports= await getDoc(doc(db,'sports',auth.currentUser.uid));
        if(sports.exists()) {
          console.log("WE MADE IT");
          const sportData=sports.data();
          return sportData;
        }
        else {
          console.log("Sport document not found");
        }
        
      }
    
    /**
     * Sends a email verification link
     */
    function signUpUserEmailPassword() {
      console.log('called signUpUserEmailPassword');
      if (auth.currentUser) {
        signOut(auth); // sign out auth's current user (who is not loggedInUser, 
                       // or else we wouldn't be here
      }
      if (!loginProps.email.includes('@')) {
        setErrorMsg('Not a valid email address');
        return;
      }
      if (loginProps.password.length < 6) {
        setErrorMsg('Password too short');
        return;
      }
      // Invoke Firebase authentication API for Email/Password sign up 
      createUserWithEmailAndPassword(auth, loginProps.email, loginProps.password)
        .then((userCredential) => {
          console.log(`signUpUserEmailPassword: sign up for email ${loginProps.email} succeeded (but email still needs verification).`);
  
          // Clear email/password inputs
          loginProps.setEmail(loginProps.defaultEmail);
          loginProps.setPassword(loginProps.defaultPassword);
  
          // Note: could store userCredential here if wanted it later ...
          // console.log(`createUserWithEmailAndPassword: setCredential`);
          // setCredential(userCredential);
  
          // Send verication email
          console.log('signUpUserEmailPassword: about to send verification email');
          sendEmailVerification(auth.currentUser)
          .then(() => {
              console.log('signUpUserEmailPassword: sent verification email');
              setErrorMsg(`A verification email has been sent to ${loginProps.email}. You will not be able to sign in to this account until you click on the verification link in that email.`); 
              // Email verification sent!
              // ...
            });
        })
        .catch((error) => {
          console.log(`signUpUserEmailPassword: sign up failed for email ${loginProps.email}`);
          const errorMessage = error.message;
          // const errorCode = error.code; // Could use this, too.
          console.log(`createUserWithEmailAndPassword: ${errorMessage}`);
          setErrorMsg(`createUserWithEmailAndPassword: ${errorMessage}`);
        });
    }

    /**
     * Logs in the user 
     */
    function signInUserEmailPassword() {
      console.log('called signInUserEmailPassword');
      console.log(`signInUserEmailPassword: emailOf(currentUser)0=${emailOf(auth.currentUser)}`); 
      console.log(`signInUserEmailPassword: emailOf(loginProps.loggedInUser)0=${emailOf(loginProps.loggedInUser)}`); 
      // Invoke Firebase authentication API for Email/Password sign in 
      // Use Email/Password for authentication 
      signInWithEmailAndPassword(auth, loginProps.email, loginProps.password)
                                 /* 
                                 defaultEmail ? defaultEmail : email, 
                                 defaultPassword ? defaultPassword : password
                                 */
        .then(async (userCredential) => {
          console.log(`signInUserEmailPassword succeeded for email ${loginProps.email}; have userCredential for emailOf(auth.currentUser)=${emailOf(auth.currentUser)} (but may not be verified)`); 
          console.log(`signInUserEmailPassword: emailOf(currentUser)1=${emailOf(auth.currentUser)}`); 
          console.log(`signInUserEmailPassword: emailOf(loginProps.loggedInUser)1=${emailOf(loginProps.loggedInUser)}`); 
  
          // Only log in auth.currentUser if their email is verified
          checkEmailVerification();

          // Prompt the user to answer additional questions upon successful sign-in
          if (auth.currentUser && auth.currentUser.emailVerified) {
            console.log("HEREEEEEE please");
            const userProfile= await getUserProfile(auth.currentUser.uid);
            console.log("HERE");
            console.log("PROFILE",userProfile);
            if(!userProfile) {
              console.log("GOT here,no profile");
              //navigation.navigate('ProfileStack',{  firebaseProps: firebaseProps });
            }
          }

          // Clear email/password inputs 
          loginProps.setEmail(loginProps.defaultEmail);
          loginProps.setPassword(loginProps.defaultPassword);
  
          // Note: could store userCredential here if wanted it later ...
          // console.log(`createUserWithEmailAndPassword: setCredential`);
          // setCredential(userCredential);
      
          })
        .catch((error) => {
          console.log(`signUpUserEmailPassword: sign in failed for email ${loginProps.email}`);
          const errorMessage = error.message;
          // const errorCode = error.code; // Could use this, too.
          console.log(`signInUserEmailPassword: ${errorMessage}`);
          setErrorMsg(`signInUserEmailPassword: ${errorMessage}`);
        });
    }
    /**
     * Checks if the user has verified the email using the verification link
     */
    function checkEmailVerification() {
      if (auth.currentUser) {
        console.log(`checkEmailVerification: auth.currentUser.emailVerified=${auth.currentUser.emailVerified}`);
        if (auth.currentUser.emailVerified) {
          console.log(`checkEmailVerification: setLoggedInUser for ${auth.currentUser.email}`);
          loginProps.setLoggedInUser(auth.currentUser);
          console.log("checkEmailVerification: setErrorMsg('')");
          setErrorMsg('');
          //navigation.navigate("ProfileStack",{firebaseProps: firebaseProps });
        } else {
          console.log('checkEmailVerification: remind user to verify email');
          setErrorMsg(`You cannot sign in as ${auth.currentUser.email} until you verify that this is your email address. You can verify this email address by clicking on the link in a verification email sent by this app to ${auth.currentUser.email}.`)
        }
      }
    }

  return (
    <View style={styles.screen}>
      <View style={loginProps.loggedInUser === null ? styles.signInOutPane : styles.hidden}>
        <Text>SignInPane</Text>
        <View style={styles.labeledInput}>
            <Text style={styles.inputLabel}>Email:</Text>
            <TextInput 
              placeholder="Enter your email address" 
              style={styles.textInput} 
              value={loginProps.email} 
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="off"
              autoCorrect={false}
              onChangeText={ 
                text => {
                  loginProps.setEmail(text);
                  setErrorMsg(''); // Clear any error message
                }
              } />
          </View>
          <View style={styles.labeledInput}>
            <Text style={styles.inputLabel}>Password:</Text>
            <TextInput 
              placeholder="Enter your password" 
              style={styles.textInput} 
              value={loginProps.password} 
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="off"
              autoCorrect={false}
              onChangeText={ 
                text => {
                  loginProps.setPassword(text);
                  setErrorMsg(''); // Clear any error message
                }
              }/>
          </View>
          <View style={styles.buttonHolder}>
            <Button
              mode="contained" 
              style={styles.button}
              labelStyle={styles.buttonText}
              onPress={() => signInUserEmailPassword()}>
                Sign In
            </Button>
            <Button
              mode="contained" 
              style={styles.button}
              labelStyle={styles.buttonText}
              onPress={() => signUpUserEmailPassword()}>
                Sign Up
            </Button>
          </View>
          <View style={errorMsg === '' ? styles.hidden : styles.errorBox}>
            <Text style={styles.errorMessage}>{errorMsg}</Text>
          </View>
      </View>
      <View style={loginProps.loggedInUser === null ? styles.hidden : styles.signInOutPane }>
            <Button
              mode="contained" 
              style={styles.button}
              labelStyle={styles.buttonText}
              onPress={() => loginProps.logOut()}>
                Sign Out
            </Button>
     </View>
    </View>
 );

}
