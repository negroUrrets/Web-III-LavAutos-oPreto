import styled from 'styled-components';

const StyledButton = styled.button`
  border: 0;
  border-radius: 999px;
  cursor: pointer;
  font-weight: 700;
  padding: 0.55rem 1.35rem;
  color: ${({ theme, $variant }) =>
    $variant === 'danger' ? theme.lightText : theme.lightText};
  background: ${({ theme, $variant }) => {
    if ($variant === 'danger') {
      return theme.danger;
    }
    if ($variant === 'secondary') {
      return theme.accent;
    }
    return theme.primary;
  }};
  transition:
    transform 150ms ease,
    filter 150ms ease,
    background-color 180ms ease;

  &:hover:not(:disabled) {
    filter: brightness(1.08);
    transform: translateY(-1px);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }
`;

export default StyledButton;
