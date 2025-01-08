import React, { useEffect, useState } from 'react';

const CustomIcons = ({ name, size = 16 }) => {
  const [svgContent, setSvgContent] = useState(null);

  const icons = {
    eyeClose: '/icons/eyeClose.svg',
    eyeOpen: '/icons/eyeOpen.svg',
    bell: '/icons/bell.svg',
    bellNotification: '/icons/bellNotification.svg',
    calendar: '/icons/calendar.svg',
    dashboard: '/icons/dashboardIcon.svg',
    download: '/icons/download.svg',
    issues: '/icons/issuesIcon.svg',
    imgUpload: '/icons/img-upload.svg',
    imgUpload2: '/icons/img-upload-2.svg',
    inspections: '/icons/inspections.svg',
    facilityIcon: '/icons/facilityIcon.svg',
    locationIcon: '/icons/locationIcon.svg',
    usersIcon: '/icons/usersIcon.svg',
  };

  const iconPath = icons[name];

  useEffect(() => {
    if (iconPath) {
      fetch(iconPath)
        .then((response) => response.text())
        .then((data) => {
          // Replace the first color (#4E5D6C) with currentColor to allow parent color override
          const updatedSvg = data
            .replace(/fill="#4E5D6C"/g, 'fill="currentColor"') // Change this color to inherit from parent
            .replace(/fill="[^"]+"/g, (match) => {
              // Keep the second color (#E4E3E4) as is
              if (match === 'fill="#E4E3E4"' || match === 'fill="#F9C4D2"') {
                return match; // Don't change the second color
              }
              return match.replace(/fill="[^"]+"/, 'fill="currentColor"'); // Update other colors to currentColor if needed
            })
            .replace(/<svg([^>]+)>/g, (match, svgProps) => {
              // Ensure viewBox exists and add it if it's missing
              if (!/viewBox="[^"]+"/.test(svgProps)) {
                svgProps += ' viewBox="0 0 16 16"'; // Default viewBox value (adjust as needed)
              }
              return `<svg${svgProps}>`;
            });
          setSvgContent(updatedSvg);
        })
        .catch((error) => {
          console.error('Error loading SVG:', error);
        });
    }
  }, [iconPath]);

  if (!iconPath || !svgContent) {
    console.warn(`Icon "${name}" not found or failed to load`);
    return null;
  }

  return (
    <svg
      width={size}
      height={size}
      dangerouslySetInnerHTML={{ __html: svgContent }}
    />
  );
};

export default CustomIcons;
