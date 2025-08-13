import { Injectable } from '@angular/core';

export interface LoginThemeInterface {
  leftSide: {
      appLogo?: string;
      appLogoColor?: string; // '#EC4F82'
      bgImage?: string;
      bgColor?: string; // '#F8B9CD'
      bgImageOverlay?: string; // 'rgba(0,0,0,0.4)'
      title?: string;
      intro?: string;
      copyColor?: string; // 'white'
  };
  rightSide: {
      title?: string,
      bgColor?: string; // '#FFFFFF'
      copyColor?: string; // '#6C6C6C'
      inputBg?: string; // 'gray' | 'white'
  };
}

@Injectable({
  providedIn: 'root'
})
export class LoginService {

  private themes = [
    {
      leftSide: {
        appLogo: 'erpLogo',
        appLogoColor: '#EC4F82',
        bgImage: '../assets/img/background/loginBg7.jpg',
        bgImageOverlay: 'rgba(0,0,0,0.4)',
        title: 'Welcome to Chorus!',
        intro: 'The digital transformation platform for the furniture industry.',
        copyColor: 'white'
      },
      rightSide: {
        title: 'Global Views',
        bgColor: '#FFFFFF',
        copyColor: '#6C6C6C',
        inputBg: 'gray',
      }
    },
    {
      leftSide: {
        appLogo: 'erpLogo',
        appLogoColor: '#EC4F82',
        bgImage: '../assets/img/background/loginBg8.jpg',
        bgImageOverlay: 'rgba(0,0,0,0.4)',
        title: 'Welcome to Chorus!',
        intro: 'The digital transformation platform for the furniture industry.',
        copyColor: 'white'
      },
      rightSide: {
        title: 'Global Views',
        bgColor: '#FFFFFF',
        copyColor: '#6C6C6C',
        inputBg: 'gray',
      }
    },
    {
      leftSide: {
        appLogo: 'erpLogo',
        appLogoColor: '#EC4F82',
        bgImage: '../assets/img/background/loginBg9.jpg',
        bgImageOverlay: 'rgba(0,0,0,0.4)',
        title: 'Welcome to Chorus!',
        intro: 'The digital transformation platform for the furniture industry.',
        copyColor: 'white'
      },
      rightSide: {
        title: 'Global Views',
        bgColor: '#FFFFFF',
        copyColor: '#6C6C6C',
        inputBg: 'gray',
      }
    },
    // {
    //   leftSide: {
    //     appLogo: 'erpLogo',
    //     appLogoColor: '#EC4F82',
    //     bgImage: '../assets/img/background/loginBg4.jpg',
    //     bgImageOverlay: 'rgba(0,0,0,0.4)',
    //     title: 'Welcome to Chorus!',
    //     intro: 'The digital transformation platform for the furniture industry.',
    //     copyColor: 'white'
    //   },
    //   rightSide: {
    //     bgColor: '#FFFFFF',
    //     copyColor: '#6C6C6C',
    //     inputBg: 'gray',
    //   }
    // },
    // {
    //   leftSide: {
    //     appLogo: 'erpLogo',
    //     appLogoColor: '#EC4F82',
    //     bgColor: '#F8B9CD',
    //     title: 'Welcome to Chorus!',
    //     intro: 'The digital transformation platform for the furniture industry.',
    //     copyColor: 'white'
    //   },
    //   rightSide: {
    //     bgColor: '#FFFFFF',
    //     copyColor: '#6C6C6C',
    //     inputBg: 'gray',
    //   }
    // },
    // {
    //   leftSide: {
    //     appLogo: 'erpLogo',
    //     appLogoColor: '#ffffff',
    //     bgColor: '#EC4F82',
    //     title: 'Welcome to Chorus!',
    //     intro: 'The digital transformation platform for the furniture industry.',
    //     copyColor: 'white'
    //   },
    //   rightSide: {
    //     bgColor: '#FFFFFF',
    //     copyColor: '#6C6C6C',
    //     inputBg: 'gray',
    //   }
    // },
    // {
    //   leftSide: {
    //     appLogo: 'erpLogo',
    //     appLogoColor: '#EC4F82',
    //     bgImage: '../assets/img/background/loginBg6.jpg',
    //     bgImageOverlay: 'rgba(0,0,0,0.4)',
    //     title: 'Welcome to Chorus!',
    //     intro: 'The digital transformation platform for the furniture industry.',
    //     copyColor: 'white'
    //   },
    //   rightSide: {
    //     bgColor: '#F9C9D9',
    //     copyColor: '#000000',
    //     inputBg: 'white',
    //   }
    // }
  ];

  constructor() { }

  getRandomTheme() {
    return this.themes[Math.floor(Math.random() * this.themes.length)];
  }
}
