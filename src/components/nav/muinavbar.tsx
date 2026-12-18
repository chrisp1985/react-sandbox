import { useState } from "react";
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Stack,
  Button,
  Menu,
  MenuItem,
  Divider,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Tooltip,
} from "@mui/material";
import DonutSmallIcon from "@mui/icons-material/DonutSmall";
import PaletteIcon from "@mui/icons-material/Palette";
import CheckIcon from "@mui/icons-material/Check";
import { useNavigate } from "react-router-dom";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import MenuIcon from "@mui/icons-material/Menu";
import { themeColours, themeNames, type ThemeName } from "../../theme/themes";
import { useThemeMode } from "../../theme/ThemeModeContext";

const MuiNavBar = () => {

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [themeAnchor, setThemeAnchor] = useState<null | HTMLElement>(null);
  const navigate = useNavigate();
  const { themeName, setThemeName } = useThemeMode();

  const open = Boolean(anchorEl);
  const themeMenuOpen = Boolean(themeAnchor);

  const handleProjectsClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const closeMenus = () => {
    handleClose();
    handleMobileClose();
    setThemeAnchor(null);
  };

  const goTo = (path: string) => {
    navigate(path);
    closeMenus();
  };

  const selectTheme = (name: ThemeName) => {
    setThemeName(name);
    closeMenus();
  };

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [mobileAnchor, setMobileAnchor] = useState<null | HTMLElement>(null);
  const mobileOpen = Boolean(mobileAnchor);

  const handleMobileClick = (event: React.MouseEvent<HTMLElement>) => {
    setMobileAnchor(event.currentTarget);
  };

  const handleMobileClose = () => {
    setMobileAnchor(null);
  };

  const menuItemStyle = {
    fontFamily: "Bebas Neue, sans-serif",
    fontSize: "1.25rem",
    color: "black"
  };

  const renderThemeItems = () =>
    themeNames.map((name) => {
      const colours = themeColours[name];
      const selected = name === themeName;
      return (
        <MenuItem key={name} sx={menuItemStyle} selected={selected} onClick={() => selectTheme(name)}>
          <ListItemIcon>
            {selected ? <CheckIcon fontSize="small" /> : null}
          </ListItemIcon>
          <ListItemText disableTypography>{colours.label}</ListItemText>
          <Stack direction="row" spacing={0.5} sx={{ ml: 2 }}>
            {[colours.primary, colours.secondary].map((swatch) => (
              <span
                key={swatch}
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: "50%",
                  backgroundColor: swatch,
                  border: "1px solid rgba(0,0,0,0.4)",
                  display: "inline-block",
                }}
              />
            ))}
          </Stack>
        </MenuItem>
      );
    });

  return (
    <AppBar position="static">
      <Toolbar sx={{ backgroundColor: "nav.background", minHeight: { xs: 70, md: 100 } }}>
        <IconButton edge="start" color="inherit" sx={{ mr: 2 }}>
          <DonutSmallIcon sx={{ color: "nav.accent" }}/>
        </IconButton>
        <Typography variant="h4" color="white">
          React Playground
        </Typography>
        {isMobile ? (
        <>
          <IconButton onClick={handleMobileClick} sx={{ marginLeft: "auto", color: "nav.accent" }}>
            <MenuIcon/>
          </IconButton>

          <Menu anchorEl={mobileAnchor} open={mobileOpen} onClose={handleMobileClose}>
            <MenuItem sx={menuItemStyle} onClick={() => goTo("/")}>Home</MenuItem>
            <MenuItem sx={menuItemStyle} onClick={() => goTo("/profile")}>Projects</MenuItem>
            <MenuItem sx={menuItemStyle} onClick={() => goTo("/projects/films")}>Films</MenuItem>
            <MenuItem sx={menuItemStyle} onClick={() => goTo("/projects/nfl")}>NFL</MenuItem>
            <MenuItem sx={menuItemStyle} onClick={() => goTo("/projects/randmrest")}>Rick & Morty</MenuItem>
            <MenuItem sx={menuItemStyle} onClick={() => goTo("/projects/elexon")}>Elexon BMRS</MenuItem>
            <MenuItem sx={menuItemStyle} onClick={() => goTo("/projects/players")}>Players</MenuItem>
            <MenuItem sx={menuItemStyle} onClick={() => goTo("/projects/academy")}>Academy</MenuItem>
            <MenuItem sx={menuItemStyle} onClick={() => goTo("/projects/transfers")}>PL Transfer Analysis</MenuItem>
            <Divider />
            <ListSubheader sx={{ ...menuItemStyle, lineHeight: 2 }}>Theme</ListSubheader>
            {renderThemeItems()}
          </Menu>
        </>
      ) : (
        <Stack direction="row" spacing={2} sx={{ marginLeft: "auto", alignItems: "center" }}>
          <Button onClick={() => navigate("/")}>HOME</Button>
          <Button onClick={() => navigate("/profile")}>PROJECTS</Button>
          <Button onClick={handleProjectsClick}>PLAYGROUND</Button>
          <Tooltip title="Change theme">
            <IconButton
              aria-label="Change theme"
              onClick={(e) => setThemeAnchor(e.currentTarget)}
              sx={{ color: "nav.accent" }}
            >
              <PaletteIcon />
            </IconButton>
          </Tooltip>
        </Stack>
      )}
        <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
          <MenuItem sx={menuItemStyle} onClick={() => goTo("/projects/films")}>
              Films
          </MenuItem>
          <MenuItem sx={menuItemStyle} onClick={() => goTo("/projects/nfl")}>
              NFL
          </MenuItem>
          <MenuItem sx={menuItemStyle} onClick={() => goTo("/projects/randmrest")}>
              Rick and Morty REST
          </MenuItem>
          <MenuItem sx={menuItemStyle} onClick={() => goTo("/projects/elexon")}>
              Elexon BMRS
          </MenuItem>
          <MenuItem sx={menuItemStyle} onClick={() => goTo("/projects/players")}>
              Players
          </MenuItem>          
          <MenuItem sx={menuItemStyle} onClick={() => goTo("/projects/academy")}>
              Academy
          </MenuItem>
          <MenuItem sx={menuItemStyle} onClick={() => goTo("/projects/transfers")}>
              Premier League Transfer Analysis
          </MenuItem>
        </Menu>
        <Menu
          anchorEl={themeAnchor}
          open={themeMenuOpen}
          onClose={() => setThemeAnchor(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "right" }}
        >
          {renderThemeItems()}
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default MuiNavBar;
