import React, { useState } from 'react';
import { Button, TextField, Box, Typography } from '@mui/material';

export default function TestAuth() {
  const [result, setResult] = useState('');

  const testRegister = async () => {
    try {
      console.log('Sending request to http://localhost:8080/api/auth/register');
      const body = { 
        name: 'Test User Direct', 
        email: 'testdirect@test.com', 
        password: 'password123' 
      };
      console.log('Request body:', body);
      
      const response = await fetch('http://localhost:8080/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      
      console.log('Response status:', response.status);
      const responseText = await response.text();
      console.log('Response text:', responseText);
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        data = { error: 'Invalid JSON response', response: responseText };
      }
      
      setResult(`Status: ${response.status}, Data: ${JSON.stringify(data)}`);
    } catch (error) {
      setResult(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const testRegisterProxy = async () => {
    try {
      console.log('Sending request to /api/auth/register');
      const body = { 
        name: 'Test User Proxy', 
        email: 'testproxy@test.com', 
        password: 'password123' 
      };
      console.log('Request body:', body);
      
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      
      console.log('Response status:', response.status);
      const responseText = await response.text();
      console.log('Response text:', responseText);
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        data = { error: 'Invalid JSON response', response: responseText };
      }
      
      setResult(`Status: ${response.status}, Data: ${JSON.stringify(data)}`);
    } catch (error) {
      setResult(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4">Test Auth Endpoints</Typography>
      <Box sx={{ mt: 2 }}>
        <Button onClick={testRegister} variant="contained" sx={{ mr: 2 }}>
          Test Direct URL
        </Button>
        <Button onClick={testRegisterProxy} variant="contained">
          Test Proxy URL
        </Button>
      </Box>
      <Box sx={{ mt: 2 }}>
        <Typography variant="h6">Result:</Typography>
        <pre>{result}</pre>
      </Box>
    </Box>
  );
}
