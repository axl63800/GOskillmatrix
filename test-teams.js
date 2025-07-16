// Simple test script to check teams API
const testTeamsAPI = async () => {
  const token = localStorage.getItem('authToken');
  console.log('Auth token:', token ? 'present' : 'missing');
  
  if (!token) {
    console.log('No auth token found, please login first');
    return;
  }
  
  try {
    const response = await fetch('http://localhost:8080/api/teams', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Response status:', response.status);
    console.log('Response OK:', response.ok);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Teams data:', data);
    } else {
      const errorText = await response.text();
      console.log('Error response:', errorText);
    }
  } catch (error) {
    console.error('Request failed:', error);
  }
};

// Run the test
testTeamsAPI();
