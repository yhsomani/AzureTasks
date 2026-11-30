import React from 'react';
import { Modal, type ModalProps } from './Modal.js';

export type DialogProps = ModalProps;

export function Dialog(props: DialogProps) {
  return <Modal {...props} />;
}
