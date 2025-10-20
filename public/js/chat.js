const userName = localStorage.getItem('name');
if(!userName) {
    window.location.replace('/');
    throw new Error('UserName is required')
}

const lblStatusOnline = document.querySelector('#status-online');
const lblStatusOffline = document.querySelector('#status-offline');

const usersUlElement = document.querySelector('ul');
const form = document.querySelector('form');
const input = document.querySelector('input');
const chatElement = document.querySelector('#chat');

const userAvatars = {
  'Tony Stark': 'https://vignette.wikia.nocookie.net/marvelcinematicuniverse/images/7/73/SMH_Mentor_6.png',
  'Yuz': './img/yuz.jpg'
};

const rederUser = ( users ) => {
    usersUlElement.innerHTML = '';
    users.forEach((user) => {
        const liElement = document.createElement('li');
        liElement.innerText = user.name;
        usersUlElement.appendChild(liElement);
    });
}

const rederMessage = ( payload ) => {
    const { userId, message, name } = payload;
    const divElement = document.createElement('div');
    divElement.classList.add('message');

    if( userId !== socket.id ) {
        divElement.classList.add('incoming');
    }

    divElement.innerHTML = `
    <small>${ name }</small>
    <p>${ message }</p>
    `;
    chatElement.appendChild( divElement );

    chatElement.scrollTop = chatElement.scrollHeight;
}

form.addEventListener('submit', (event) => {
    event.preventDefault();

    const message = input.value;
    input.value = '';

    socket.emit('send-message', message);
})

const socket = io({
    auth: {
        token: 'ABC-123',
        name: userName
    }
});

function getHours() {
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    return `Hoy a las ${hours}:${minutes}`
}

socket.on('connect', () => {
   lblStatusOnline.classList.remove('hidden');
   lblStatusOffline.classList.add('hidden');
   const nameDiv = document.getElementById('name');
   const hour = document.getElementsByClassName('seen');
  if (nameDiv) nameDiv.textContent = userName;
  const seenDiv = document.querySelector('.seen');
  const time = document.querySelector('.time');
  
  if (seenDiv) seenDiv.textContent = getHours();
  if (time) time.textContent = getHours();

  const picDiv = document.querySelector('.pic');
  const avatar = userAvatars[userName] || 'img/yuz.png';
  if (picDiv) {
    picDiv.style.backgroundImage = `url(${avatar})`;
  }
   
});

socket.on('disconnect', () => {
    lblStatusOnline.classList.add('hidden');
   lblStatusOffline.classList.remove('hidden');
});

socket.on('welcome-nessage', (data) => {
    console.log({data});
});

socket.on('on-clients-changed', rederUser);

socket.on('on-message', rederMessage);