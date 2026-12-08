import { styled } from '@mui/material/styles'

import { ExternalLinkIcon, PersonIcon, PersonLightIcon } from '../assets'

const RemoteContentSandBox = styled('div')<{ centered: boolean; smallText: boolean }>(
  ({ theme, centered, smallText }) => ({
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography[smallText ? 'body2' : 'body1'].fontSize,
    lineHeight: theme.typography[smallText ? 'body2' : 'body1'].lineHeight,
    display: 'flow-root', // clearfix for the img floats

    ...(centered ? { textAlign: 'center', listStylePosition: 'inside' } : {}),
    '& img': {
      maxWidth: '100%',
      maxHeight: '100%',
      objectFit: 'contain',

      '&.alignright': {
        float: 'inline-end',
      },

      '&.alignleft': {
        float: 'inline-start',
      },

      '&.aligncenter': {
        display: 'block',
        margin: 'auto',
      },
    },

    '& figure': {
      marginInlineStart: 0,
      textAlign: 'center',
      margin: '15px auto',

      '@media only screen and (width <= 640px)': {
        width: '100% !important',
      },
    },

    '& figcaption': {
      fontStyle: 'italic',
      paddingInline: 16,
    },

    '& table': {
      display: 'block',
      width: '100% !important',
      height: 'auto !important', // need important because of badly formatted remote content
      overflow: 'auto',
    },

    '& tbody, & thead': {
      display: 'table', // little bit hacky, but works in all browsers, even IE11 :O
      width: '100%',
      boxSizing: 'border-box',
      borderCollapse: 'collapse',
    },

    '& tbody, & thead, & th, & td': {
      border: `1px solid ${theme.palette.background.accent}`,
    },

    '& a': {
      overflowWrap: 'break-word',
      color: theme.palette.primary.main,
    },

    '& details > *': {
      padding: '0 8px',
    },

    '& details > img': {
      padding: 0,
    },

    '& details > summary': {
      padding: 0,
    },

    '& pre': {
      overflowX: 'auto',
    },

    '& .link-external::after': {
      content: "''",
      display: 'inline-block',

      // use double quotes otherwise it won't be rendered, see https://vite.dev/guide/assets about inlining SVGs through url()
      maskImage: `url("${ExternalLinkIcon}")`,
      width: 16,
      height: 16,
      backgroundColor: 'currentcolor',
      maskSize: 'contain',
      maskRepeat: 'no-repeat',
      verticalAlign: 'middle',
      marginInline: 4,
    },

    '& iframe': {
      border: 'none',
      borderBottom: `1px solid ${theme.palette.divider}`,

      [theme.breakpoints.down('md')]: {
        maxWidth: '100%',
      },
    },

    '& .iframe-container': {
      display: 'flex',
      padding: 4,
      flexDirection: 'column',
      border: `1px solid ${theme.palette.divider}`,
      borderRadius: 4,
      boxShadow: '0 1px 3px rgb(0 0 0 / 10%), 0 1px 2px rgb(0 0 0 / 15%)',
    },

    '& .iframe-info-text': {
      display: 'flex',
      padding: 12,
      justifyContent: 'space-between',
    },

    '& .iframe-info-text > input': {
      marginInlineStart: 12,
      cursor: 'pointer',
    },

    '& .iframe-info-text > label': {
      cursor: 'pointer',
    },

    '& .iframe-source': {
      display: 'contents',
      fontWeight: 'bold',
    },

    '& .contact-card': {
      display: 'inline-block',
      textAlign: 'start',
      boxSizing: 'border-box',
      padding: 16,
      borderRadius: 4,
      backgroundRepeat: 'no-repeat',
      backgroundColor: theme.isContrastTheme ? `${theme.palette.text.primary}10` : 'rgb(127 127 127 / 15%)',
      backgroundImage: `linear-gradient(to right, ${theme.palette.background.default}F0 0 100%), url(${theme.isContrastTheme ? PersonLightIcon : PersonIcon})`,
      backgroundBlendMode: 'difference',
      backgroundPosition: 'calc(100% + 32px) 100%, calc(100% + 24px) calc(100% + 24px)',
      backgroundSize: 104,
      boxShadow: '0 1px 1px rgb(0 0 0 / 40%)',
      width: '100%',
      marginBottom: 16,

      '& p': {
        marginTop: 4,
        marginBottom: 0,
      },

      '& h4': {
        marginBottom: 12,
        marginTop: 0,
      },

      '& img': {
        color: theme.palette.text.primary,
        marginInlineEnd: 8,
      },

      '& ul.details': {
        paddingInlineStart: 24,
        margin: 0,

        '& li': {
          position: 'relative',

          '&:has(img:first-of-type)': {
            listStyle: 'none',
          },

          '& img:first-of-type': {
            position: 'absolute',
            insetInlineStart: -24,
            top: 1,
            width: 16,
            height: 16,
          },
        },
      },
    },

    '& #opt-in-settings-link': {
      marginInlineStart: 12,
      padding: 0,
      cursor: 'pointer',
      alignSelf: 'center',
    },
  }),
)

export default RemoteContentSandBox
